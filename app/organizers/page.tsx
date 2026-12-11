import type { Metadata } from "next";
import { event } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Organizers",
  description: `The organizers of ${event.fullName}.`,
  path: "/organizers",
});

export default function OrganizersPage() {
  const organizers = ["Organizer nr 1", "Organizer nr 2", "Organizer nr 3"];

  return (
    <main
      style={{
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "40px 24px 64px",
        color: "#ffffff",
      }}
    >
      <h1
        style={{
          fontSize: "36px",
          fontWeight: "bold",
          marginBottom: "40px",
        }}
      >
        Organizers
      </h1>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
          gap: "48px",
          alignItems: "center",
        }}
      >
        {organizers.map((name) => (
          <div
            key={name}
            style={{
              aspectRatio: "1 / 1",
              backgroundColor: "#c8d0d8",
              color: "#111111",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "20px",
              textAlign: "center",
              fontSize: "18px",
              fontWeight: "500",
            }}
          >
            {name}
          </div>
        ))}
      </div>
    </main>
  );
}