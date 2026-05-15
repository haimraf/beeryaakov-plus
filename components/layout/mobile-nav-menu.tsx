"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import PublicIcon, { type PublicIconName } from "@/components/shared/public-icon";

type MenuLink = {
  href: string;
  label: string;
  icon: PublicIconName;
  highlight?: boolean;
};

const menuLinks: MenuLink[] = [
  { href: "/", label: "עמוד הבית", icon: "home" },
  { href: "/businesses", label: "לכל העסקים", icon: "layout-grid" },
  { href: "/tools", label: "כלים לתושבים ולעסקים", icon: "sparkles" },
  { href: "/how-it-works", label: "איך זה עובד", icon: "help-circle" },
  { href: "/guide", label: "מדריך BY+", icon: "map-pin" },
  { href: "/founders", label: "נבחרת המייסדים", icon: "award" },
  { href: "/contact", label: "יצירת קשר", icon: "mail" },
  {
    href: "/join?source=mobile-menu",
    label: "הוספת עסק",
    icon: "plus-circle",
    highlight: true,
  },
];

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

  return (
    <div ref={containerRef} className="sm:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? "סגירת תפריט הניווט" : "פתיחת תפריט הניווט"}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[rgba(148,163,184,0.2)] bg-[rgba(13,22,43,0.78)] text-[#EEF0FF] shadow-sm transition hover:-translate-y-0.5 hover:bg-[rgba(79,111,232,0.16)] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#081122]"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>

      {open ? (
        <div
          id={panelId}
          role="menu"
          aria-label="ניווט BY+"
          className="absolute inset-x-0 top-full z-40 border-b border-[rgba(99,108,200,0.22)] bg-[rgba(8,17,34,0.97)] shadow-[0_22px_45px_rgba(0,0,0,0.45)] backdrop-blur-xl"
        >
          <ul className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4">
            {menuLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={
                    link.highlight
                      ? "group inline-flex w-full items-center gap-3 rounded-xl bg-gradient-to-r from-[#4F6FE8] via-[#6D5DF6] to-[#8B5CF6] px-3 py-2.5 text-sm font-black text-white shadow-[0_10px_24px_rgba(79,111,232,0.26)] transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#081122]"
                      : "group inline-flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#9DA3C8] transition hover:bg-[rgba(79,111,232,0.16)] hover:text-[#EEF0FF] focus:outline-none focus:ring-2 focus:ring-[#2DD4BF] focus:ring-offset-2 focus:ring-offset-[#081122]"
                  }
                >
                  <PublicIcon
                    name={link.icon}
                    className={
                      link.highlight
                        ? "h-4 w-4"
                        : "h-4 w-4 text-[#5B6080] transition group-hover:text-[#2DD4BF]"
                    }
                  />
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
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
