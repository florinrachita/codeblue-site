"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { adminLink, event, navLinks } from "@/lib/data";

/** Below this width the links fold into the "Menu" button. Keep in sync with app/globals.css. */
const DESKTOP_QUERY = "(min-width: 820px)";

/** Without JavaScript the menu button does nothing, so show the links as a plain list instead. */
const NO_SCRIPT_CSS = `@media (max-width: 819px) {
  .menu-toggle { display: none !important; }
  .site-menu { position: static !important; grid-column: 1 / -1; margin-inline: -12px; padding-inline: 0 !important; border-bottom: 0 !important; visibility: visible !important; opacity: 1 !important; transform: none !important; box-shadow: none !important; }
}`;

export default function Header() {
  const pathname = usePathname();
  // The menu remembers the page it was opened on, so going to another page closes it.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const close = () => setOpenOn(null);

  const headerRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenOn(null);
        toggleRef.current?.focus();
      }
    };
    // A tap anywhere outside the header closes the menu.
    const onPointerDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpenOn(null);
    };
    // Growing the window to desktop width shows the links in the bar again.
    const desktop = window.matchMedia(DESKTOP_QUERY);
    const onBreakpoint = () => {
      if (desktop.matches) setOpenOn(null);
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    desktop.addEventListener("change", onBreakpoint);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      desktop.removeEventListener("change", onBreakpoint);
    };
  }, [open]);

  return (
    <header
      ref={headerRef}
      className="site-header"
      // Tabbing out of the open menu closes it, so it never covers the focused element.
      onBlur={(e) => {
        if (open && !e.currentTarget.contains(e.relatedTarget as Node | null)) close();
      }}
    >
      <div className="container site-header__inner">
        <Link href="/" className="brand">
          <span>
            {event.name} <span aria-hidden="true">//</span> {event.university}
          </span>
        </Link>
        <button
          ref={toggleRef}
          type="button"
          className="menu-toggle"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpenOn(open ? null : pathname)}
        >
          <span className="menu-toggle__icon" aria-hidden="true">
            <span />
          </span>
          Menu
        </button>
        {/* On desktop this wrapper is `display: contents`, so the links sit in the bar. */}
        <div
          id="site-menu"
          className="site-menu"
          onClick={(e) => {
            if ((e.target as HTMLElement).closest("a")) close();
          }}
        >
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
      </div>
      <noscript>
        <style>{NO_SCRIPT_CSS}</style>
      </noscript>
    </header>
  );
}
