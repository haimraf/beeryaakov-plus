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
        className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DDE9DF] bg-[#FFFEFA] text-[#14231E] shadow-[0_8px_20px_rgba(90,64,28,0.08)] transition hover:-translate-y-0.5 hover:border-[#0F8F83] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFBF2]"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>

      {open ? (
        <nav
          id={panelId}
          aria-label="ניווט מובייל"
          className="absolute inset-x-0 top-full z-40 border-b border-[#E8DDD0] bg-[#FFFBF2] shadow-[0_22px_45px_rgba(90,64,28,0.14)]"
        >
          <ul className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-4">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={closeMenu}
                  className="group inline-flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#4F5F58] transition hover:bg-[#F5FBF7] hover:text-[#0F766E] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFBF2]"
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
              className="inline-flex items-center gap-2 rounded-full bg-[#0F8F83] px-3 py-1.5 text-xs font-bold text-white shadow-[0_8px_20px_rgba(15,143,131,0.18)] transition hover:bg-[#0B766D] focus:outline-none focus:ring-2 focus:ring-[#0F8F83] focus:ring-offset-2 focus:ring-offset-[#FFFBF2]"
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
