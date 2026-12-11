import type { Metadata } from "next";
import PagePlaceholder from "@/components/PagePlaceholder";
import { emptyPages, event } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Organizers",
  description: `The organizers of ${event.fullName}.`,
  path: "/organizers",
});

export default function OrganizersPage() {
  return <PagePlaceholder title="Organizers" {...emptyPages.organizers} />;
}
