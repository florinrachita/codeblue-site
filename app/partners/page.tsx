import type { Metadata } from "next";
import PagePlaceholder from "@/components/PagePlaceholder";
import { emptyPages, event } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Partners",
  description: `The partners of ${event.fullName}.`,
  path: "/partners",
});

export default function PartnersPage() {
  return <PagePlaceholder title="Partners" {...emptyPages.partners} />;
}
