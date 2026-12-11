import type { ReactNode } from "react";
import { isPlaceholder } from "@/lib/placeholder";

type Props = {
  /** A URL, or a [PLACEHOLDER] while the real link is unknown. */
  href: string;
  className?: string;
  /** Opens in a new tab and shows an arrow. */
  external?: boolean;
  children: ReactNode;
};

/**
 * A link that degrades to plain text while its URL is still a placeholder,
 * so the page never ships dead links.
 */
export default function SmartLink({ href, className, external = false, children }: Props) {
  if (isPlaceholder(href)) {
    return <span className={`${className ?? ""} is-placeholder`.trim()}>{children}</span>;
  }

  if (!external) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }

  return (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      {children}
      <span aria-hidden="true">&nbsp;↗</span>
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
