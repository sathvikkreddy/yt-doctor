import { start } from "workflow/api"
import { NextResponse } from "next/server"
import { handleTitleRecommendations } from "@/workflows/title-recommendations"
export async function POST(request: Request) {
  const { channelHandle } = await request.json()
  // Executes asynchronously and doesn't block your app
  await start(handleTitleRecommendations, [channelHandle])
  return NextResponse.json({
    message: "Title recommendations workflow started",
  })
}
