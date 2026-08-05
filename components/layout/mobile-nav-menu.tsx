"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import PublicIcon, { type PublicIconName } from "@/components/shared/public-icon";

type MenuLink = {
  href: string;
  label: string;
  icon: PublicIconName;
};

const navLinks: MenuLink[] = [
  { href: "/", label: "עמוד הבית", icon: "home" },
  { href: "/businesses", label: "לכל העסקים", icon: "layout-grid" },
  { href: "/for-businesses", label: "לבעלי עסקים", icon: "plus-circle" },
  { href: "/tools", label: "כלים לתושבים ולעסקים", icon: "sparkles" },
  { href: "/how-it-works", label: "איך זה עובד", icon: "help-circle" },
  { href: "/guide", label: "מדריך BY+", icon: "map-pin" },
  { href: "/founders", label: "נבחרת המייסדים", icon: "award" },
  { href: "/contact", label: "יצירת קשר", icon: "mail" },
];

const joinHref = "/for-businesses?source=mobile-menu";

export default function MobileNavMenu() {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown as EventListener);

    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown as EventListener);
    };
  }, [open]);

  const closeMenu = () => setOpen(false);

  return (
    <div ref={containerRef} className="sm:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "סגירת תפריט הניווט" : "פתיחת תפריט הניווט"}
        onClick={() => setOpen((value) => !value)}
        className="by-icon-button focus:outline-none"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>

      {open ? (
        <nav
          id={panelId}
          aria-label="ניווט מובייל"
          className="by-mobile-nav-panel absolute inset-x-0 top-full z-40"
        >
          <ul className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  className="by-nav-link by-mobile-nav-link group w-full gap-3 px-3 py-2.5 text-sm font-semibold focus:outline-none"
                >
                  <PublicIcon
                    name={link.icon}
                    className="h-4 w-4 text-[#7D6D55] transition group-hover:text-[#0F8F83]"
                  />
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="mx-auto w-full max-w-6xl border-t border-[#E8DDD0] px-4 py-3">
            <Link
              href={joinHref}
              onClick={closeMenu}
              className="by-button by-button--pill by-button--primary gap-2 px-3 text-xs font-bold focus:outline-none"
            >
              <PublicIcon name="plus-circle" className="h-3.5 w-3.5" />
              הוספת עסק למאגר
            </Link>
          </div>
        </nav>
      ) : null}
    </div>
  );
}

function MenuIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="m6 6 12 12" />
      <path d="m18 6-12 12" />
    </svg>
  );
}
