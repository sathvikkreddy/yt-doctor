import { google } from "@ai-sdk/google"
import { generateObject } from "ai"
import { fetch } from "workflow"
import z from "zod"
import { Resend } from "resend"
import RecommendationsEmailTemplate from "@/lib/email-template"

const YOUTUBE_DATA_API_V3_KEY = process.env.YOUTUBE_DATA_API_V3_KEY ?? ""

export async function handleTitleRecommendations(channelHandle: string) {
  "use workflow"
  const channelId = await getChannelIdFromHandle(channelHandle)
  const titles = await getLatestChannelVideos(channelId)
  const aiRecommendations = await getAiRecommendations(titles)
  //   await sleep("5s") // Pause for 5s - doesn't consume any resources
  await sendTitleRecommendationsEmail(aiRecommendations)
  return { recommendations: aiRecommendations, status: "sent" }
}

/**
 * Fetches the permanent Channel ID from a given YouTube handle (@name).
 * @param handleName The YouTube channel's handle (e.g., '@PranayVarmaYouTube').
 * @returns A promise that resolves to the Channel ID string.
 */
async function getChannelIdFromHandle(channelHandle: string): Promise<string> {
  const endpoint = "https://www.googleapis.com/youtube/v3/channels"

  const url = new URL(endpoint)
  url.searchParams.append("part", "id")
  url.searchParams.append("forHandle", channelHandle) // Use the handle here
  url.searchParams.append("key", YOUTUBE_DATA_API_V3_KEY)

  const response = await fetch(url.toString())

  if (!response.ok) {
    throw new Error(`Channel ID Lookup failed! Status: ${response.status}`)
  }

  const data: { items: { id: string }[] } = await response.json()

  if (data.items.length === 0) {
    throw new Error(`Channel not found for handle: ${channelHandle}`)
  }

  // The Channel ID is in the 'id' field of the first item
  return data.items[0].id
}

// Our workflow function defined earlier
async function getLatestChannelVideos(
  channelId: string,
  maxVideos = 5
): Promise<string[]> {
  const uploadPlaylistId = channelId.replace("UC", "UULF") // Unofficial prefix for uploads

  // Step 3: Query the Playlist (this is more efficient than search.list)
  const playlistEndpoint = "https://www.googleapis.com/youtube/v3/playlistItems"
  const playlistUrl = new URL(playlistEndpoint)

  playlistUrl.searchParams.append("part", "snippet")
  playlistUrl.searchParams.append("playlistId", uploadPlaylistId)
  playlistUrl.searchParams.append("maxResults", maxVideos.toString())
  playlistUrl.searchParams.append("key", YOUTUBE_DATA_API_V3_KEY ?? "")
  try {
    const playlistResponse = await fetch(playlistUrl.toString())

    if (!playlistResponse.ok) {
      throw new Error(
        `Playlist fetch failed! Status: ${playlistResponse.status}`
      )
    }

    // Type definition for the playlist response
    const playlistData: { items: { snippet: { title: string } }[] } =
      await playlistResponse.json()

    // Extract the titles from the playlist items
    const titles = playlistData.items.map(item => item.snippet.title)
    return titles
  } catch (error) {
    console.error("Failed to fetch YouTube videos:", error)
    // Return an empty array or throw an error based on your application's needs
    return []
  }
}

async function getAiRecommendations(titles: string[]) {
  "use step"

  console.log(`Getting AI recommendations for titles: ${titles}`)

  const { object } = await generateObject({
    model: google("gemini-2.5-flash"),
    output: "array",
    schema: z.object({
      currentTitle: z.string(),
      recommendedTitles: z.array(z.string()),
      reason: z.string(),
    }),
    prompt: `Generate 1-5 title recommendations for each these current titles: ${titles}.
    Title must be optimised for max views and viewers attention. Use existing if good.`,
  })
  console.log("AI recommendations: ", object)
  return object
}

async function sendTitleRecommendationsEmail(
  aiRecommendations: {
    currentTitle: string
    recommendedTitles: string[]
    reason: string
  }[]
) {
  "use step"
  const resend = new Resend(process.env.RESEND_API_KEY ?? "")

  const { data, error } = await resend.emails.send({
    from: "Acme <onboarding@resend.dev>",
    to: ["sathvikreddy8685@gmail.com"],
    subject: "Recommended Titles",
    react: RecommendationsEmailTemplate({ recommendations: aiRecommendations }),
  })

  if (error) {
    return console.error({ error })
  }

  console.log("Email sent: ", data)
}
