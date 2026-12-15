import type { Metadata } from "next";
import { event, faqItems } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "FAQ",
  description: `Frequently asked questions about ${event.fullName}.`,
  path: "/faq",
});

export default function FaqPage() {
  return (
    // A div, not <main>: the layout already wraps every page in <main>.
    <div
      style={{
        maxWidth: "900px",
        margin: "0 auto",
        padding: "48px 24px 72px",
        color: "#ffffff",
      }}
    >
      <h1
        style={{
          fontSize: "36px",
          fontWeight: "bold",
          marginBottom: "32px",
        }}
      >
        FAQ
      </h1>

      {/* The answers are in Romanian; the rest of the site is marked as English. */}
      <div lang="ro" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {faqItems.map((item) => (
          <div
            key={item.question}
            style={{
              borderRadius: "10px",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              backgroundColor: "rgba(255, 255, 255, 0.04)",
              padding: "20px",
            }}
          >
            <h2
              style={{
                fontSize: "17px",
                fontWeight: "600",
                lineHeight: "inherit",
                margin: "0 0 8px 0",
              }}
            >
              {item.question}
            </h2>
            <p style={{ fontSize: "15px", opacity: 0.75, margin: 0 }}>
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
