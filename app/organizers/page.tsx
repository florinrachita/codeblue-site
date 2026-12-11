import type { Metadata } from "next";
import { event } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Organizers",
  description: `The organizers of ${event.fullName}.`,
  path: "/organizers",
});

export default function OrganizersPage() {
  const organizers = ["Organizer 1", "Organizer 2", "Organizer 3"];

  return (
    <main className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="mb-10 text-center text-3xl font-bold">Organizers</h1>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {organizers.map((name) => (
          <div
            key={name}
            className="flex aspect-square items-center justify-center rounded-xl border border-neutral-300 bg-white/5 p-6 text-center text-lg font-semibold shadow-sm"
          >
            {name}
          </div>
        ))}
      </div>
    </main>
  );
}