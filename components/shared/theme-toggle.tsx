"use client";

import { useEffect, useState } from "react";

type ThemeName = "dark" | "light";

const STORAGE_KEY = "byplus-theme";

function getInitialTheme(): ThemeName {
  if (typeof window === "undefined") {
    return "dark";
  }
  const stored = window.localStorage.getItem(STORAGE_KEY);
  return stored === "light" ? "light" : "dark";
}

function applyTheme(theme: ThemeName) {
  document.documentElement.dataset.theme = theme;
  document.documentElement.style.colorScheme = theme;
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<ThemeName>(getInitialTheme);

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    window.localStorage.setItem(STORAGE_KEY, nextTheme);
    applyTheme(nextTheme);
  }

  const isLight = theme === "light";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="by-theme-toggle"
      aria-label={isLight ? "מעבר לערכת נושא כהה" : "מעבר לערכת נושא בהירה"}
      title={isLight ? "ערכת נושא כהה" : "ערכת נושא בהירה"}
    >
      <span className="by-theme-toggle__track" aria-hidden="true">
        <span className="by-theme-toggle__thumb">
          {isLight ? <MoonIcon /> : <SunIcon />}
        </span>
      </span>
    </button>
  );
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path
        d="M12 4V2.5M12 21.5V20M4 12H2.5M21.5 12H20M6.35 6.35 5.3 5.3M18.7 18.7l-1.05-1.05M17.65 6.35 18.7 5.3M5.3 18.7l1.05-1.05"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="12" r="4" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
      <path
        d="M20 14.6A7.5 7.5 0 0 1 9.4 4 8 8 0 1 0 20 14.6Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
