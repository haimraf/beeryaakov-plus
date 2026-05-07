"use client";

import { useEffect } from "react";

export default function ThemeToggle() {
  useEffect(() => {
    try {
      window.localStorage.setItem("byplus-theme", "dark");
      document.documentElement.dataset.theme = "dark";
      document.documentElement.classList.add("dark");
      document.documentElement.style.colorScheme = "dark";
    } catch {
      // Keep BY+ dark-first even if storage is unavailable.
    }
  }, []);

  return null;
}