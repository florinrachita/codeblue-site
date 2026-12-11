import type { Metadata } from "next";
import { event } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "FAQ",
  description: `Frequently asked questions about ${event.fullName}.`,
  path: "/faq",
});

export default function FaqPage() {
  const items = [
    { question: "FAQ item 1", answer: "Answer placeholder 1" },
    { question: "FAQ item 2", answer: "Answer placeholder 2" },
    { question: "FAQ item 3", answer: "Answer placeholder 3" },
  ];

  return (
    <main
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

      <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        {items.map((item) => (
          <div
            key={item.question}
            style={{
              borderRadius: "10px",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              backgroundColor: "rgba(255, 255, 255, 0.04)",
              padding: "20px",
            }}
          >
            <p style={{ fontSize: "17px", fontWeight: "600", margin: "0 0 8px 0" }}>
              {item.question}
            </p>
            <p style={{ fontSize: "15px", opacity: 0.75, margin: 0 }}>
              {item.answer}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}