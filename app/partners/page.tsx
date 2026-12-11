import type { Metadata } from "next";
import { event } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Partners",
  description: `The partners of ${event.fullName}.`,
  path: "/partners",
});

export default function PartnersPage() {
  const partners = [
    { tag: "PARTNER 01", title: "Partner Placeholder 1" },
    { tag: "PARTNER 02", title: "Partner Placeholder 2" },
    { tag: "PARTNER 03", title: "Partner Placeholder 3" },
  ];

  return (
    <main
      style={{
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "48px 24px 72px",
        color: "#ffffff",
      }}
    >
      <h1
        style={{
          fontSize: "36px",
          fontWeight: "bold",
          marginBottom: "36px",
        }}
      >
        Partners
      </h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "24px",
        }}
      >
        {partners.map((partner) => (
          <div
            key={partner.tag}
            style={{
              minHeight: "180px",
              borderRadius: "10px",
              border: "1px dashed rgba(255, 255, 255, 0.35)",
              backgroundColor: "rgba(255, 255, 255, 0.03)",
              padding: "24px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <span
              style={{
                fontSize: "12px",
                letterSpacing: "0.08em",
                opacity: 0.65,
              }}
            >
              {partner.tag}
            </span>

            <p
              style={{
                fontSize: "18px",
                fontWeight: "600",
                margin: 0,
              }}
            >
              {partner.title}
            </p>
          </div>
        ))}
      </div>
    </main>
  );
}