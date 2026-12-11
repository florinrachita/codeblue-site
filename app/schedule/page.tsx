import type { Metadata } from "next";
import { event } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Schedule",
  description: `Schedule for ${event.fullName}.`,
  path: "/schedule",
});

export default function SchedulePage() {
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
        Schedule
      </h1>

      <div
        style={{
          borderRadius: "10px",
          border: "1px solid rgba(255, 255, 255, 0.2)",
          backgroundColor: "rgba(255, 255, 255, 0.04)",
          padding: "24px",
        }}
      >
        <span
          style={{
            display: "block",
            fontSize: "13px",
            opacity: 0.65,
            marginBottom: "6px",
          }}
        >
          Day 1 — 00:00
        </span>
        <p style={{ fontSize: "17px", fontWeight: "600", margin: "0 0 6px 0" }}>
          Schedule placeholder
        </p>
        <p style={{ fontSize: "15px", opacity: 0.75, margin: 0 }}>
          Details placeholder
        </p>
      </div>
    </main>
  );
}