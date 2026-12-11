import type { Metadata } from "next";
import { event, site } from "./data";

type PageMetaInput = {
  /** Short page title, e.g. "Register". Omit for the home page. */
  title?: string;
  description?: string;
  /** Path of the page, e.g. "/register". */
  path: string;
};

/** Builds per-page metadata so titles, canonical URLs and Open Graph stay consistent. */
export function pageMetadata({ title, description = site.description, path }: PageMetaInput): Metadata {
  const fullTitle = title ? `${title} · ${event.name}` : event.fullName;

  return {
    title: title ?? { absolute: event.fullName },
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      locale: "en_US",
      siteName: event.fullName,
      url: path,
      title: fullTitle,
      description,
      images: [{ url: site.ogImage, alt: site.ogImageAlt }],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [site.ogImage],
    },
  };
}
