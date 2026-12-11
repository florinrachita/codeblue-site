import type { Metadata } from "next";
import PagePlaceholder from "@/components/PagePlaceholder";
import { emptyPages, event } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Schedule",
  description: `The schedule of ${event.fullName}.`,
  path: "/schedule",
});

export default function SchedulePage() {
  return <PagePlaceholder title="Schedule" {...emptyPages.schedule} />;
}
