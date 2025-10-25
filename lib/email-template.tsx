import * as React from "react"

// Define the structure of a single recommendation object
interface Recommendation {
  currentTitle: string
  recommendedTitles: string[]
  reason: string
}

// Define the component props
interface AIRecommendationsProps {
  recommendations: Recommendation[]
}

export const RecommendationsEmailTemplate = ({
  recommendations,
}: AIRecommendationsProps): React.ReactNode => {
  return (
    <div style={container}>
      {/* Header Section */}
      <div style={header}>
        <h1 style={heading}>🤖 AI Content Recommendations</h1>
      </div>

      <p style={paragraph}>
        Here are the latest content title suggestions from our AI, structured
        for easy review:
      </p>

      {/* Recommendations List */}
      <div style={listContainer}>
        {recommendations.map((item, index) => (
          <div key={index} style={card}>
            <h2 style={currentTitleHeading}>
              Current Title:{" "}
              <span style={{ fontWeight: "normal" }}>
                "{item.currentTitle}"
              </span>
            </h2>

            <p style={sectionTitle}>**Recommended Alternatives:**</p>
            <ul style={listStyle}>
              {item.recommendedTitles.map((title, titleIndex) => (
                <li key={titleIndex} style={listItem}>
                  {title}
                </li>
              ))}
            </ul>

            <p style={sectionTitle}>**Reason for Change:**</p>
            <p style={reasonText}>{item.reason}</p>

            {/* Separator between cards */}
            {index < recommendations.length - 1 && <hr style={divider} />}
          </div>
        ))}
      </div>

      {/* Footer */}
      <p style={footer}>
        Review these suggestions to optimize your content's performance.
      </p>
    </div>
  )
}

export default RecommendationsEmailTemplate

// --- Simple Inline Styles ---
const container: React.CSSProperties = {
  fontFamily: "Arial, sans-serif",
  lineHeight: "1.6",
  color: "#333",
  maxWidth: "600px",
  margin: "0 auto",
  padding: "20px",
  backgroundColor: "#ffffff",
}

const header: React.CSSProperties = {
  borderBottom: "2px solid #1a73e8",
  marginBottom: "20px",
}

const heading: React.CSSProperties = {
  fontSize: "24px",
  fontWeight: "bold",
  color: "#1a73e8",
  margin: "0",
  paddingBottom: "10px",
}

const paragraph: React.CSSProperties = {
  fontSize: "16px",
  color: "#333",
  marginBottom: "20px",
}

const listContainer: React.CSSProperties = {
  padding: "0",
}

const card: React.CSSProperties = {
  backgroundColor: "#f9f9f9",
  borderRadius: "8px",
  padding: "15px",
  marginBottom: "15px",
  border: "1px solid #eee",
}

const currentTitleHeading: React.CSSProperties = {
  fontSize: "18px",
  fontWeight: "bold",
  color: "#000000",
  margin: "0 0 10px 0",
}

const sectionTitle: React.CSSProperties = {
  fontSize: "14px",
  fontWeight: "bold",
  color: "#555",
  margin: "15px 0 5px 0",
}

const listStyle: React.CSSProperties = {
  listStyleType: "disc",
  paddingLeft: "20px",
  margin: "0 0 15px 0",
}

const listItem: React.CSSProperties = {
  fontSize: "14px",
  lineHeight: "1.5",
  color: "#333",
  marginBottom: "4px",
}

const reasonText: React.CSSProperties = {
  fontSize: "14px",
  lineHeight: "1.5",
  color: "#444",
  marginTop: "5px",
  marginBottom: "0",
}

const divider: React.CSSProperties = {
  borderColor: "#cccccc",
  margin: "20px 0",
  borderStyle: "solid",
  borderWidth: "0 0 1px 0",
}

const footer: React.CSSProperties = {
  fontSize: "12px",
  color: "#777",
  textAlign: "center",
  marginTop: "30px",
}
