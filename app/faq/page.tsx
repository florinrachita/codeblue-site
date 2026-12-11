import type { Metadata } from "next";
import PagePlaceholder from "@/components/PagePlaceholder";
import { emptyPages, event } from "@/lib/data";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "FAQ",
  description: `Frequently asked questions about ${event.fullName}.`,
  path: "/faq",
});

export default function FaqPage() {
  return <PagePlaceholder title="FAQ" {...emptyPages.faq} />;
}
