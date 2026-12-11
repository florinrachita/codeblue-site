"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { adminLink, event, navLinks } from "@/lib/data";

export default function Header() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="container site-header__inner">
        <Link href="/" className="brand">
          <span>
            {event.name} <span aria-hidden="true">//</span> {event.university}
          </span>
        </Link>
        <nav aria-label="Main">
          <ul className="nav">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="nav__link"
                  aria-current={pathname === link.href ? "page" : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link
          href={adminLink.href}
          className="nav__link nav__link--admin"
          aria-current={pathname.startsWith(adminLink.href) ? "page" : undefined}
        >
          {adminLink.label}
        </Link>
      </div>
    </header>
  );
}
