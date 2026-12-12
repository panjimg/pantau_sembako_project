import { useEffect, useRef, useState, type ReactNode } from "react";

import { ThemeContext, type ThemePreference } from "@/components/dashboard/theme-context";
const storageKey = "pantausembako:theme";

function isThemePreference(value: string | null): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

function applyTheme(theme: ThemePreference) {
  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = theme === "dark" || (theme === "system" && prefersDark);

  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemePreference>("system");
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current) {
      initialized.current = true;
      let initialTheme = theme;

      try {
        const savedTheme = window.localStorage.getItem(storageKey);
        if (isThemePreference(savedTheme)) initialTheme = savedTheme;
      } catch {
        // Theme selection still works for the current session.
      }

      applyTheme(initialTheme);
      if (initialTheme !== theme) setTheme(initialTheme);
      return;
    }

    applyTheme(theme);
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch {
      // Theme selection still works for the current session.
    }
  }, [theme]);

  useEffect(() => {
    if (theme !== "system" || typeof window.matchMedia !== "function") return;

    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = () => applyTheme("system");
    colorScheme.addEventListener("change", updateSystemTheme);

    return () => colorScheme.removeEventListener("change", updateSystemTheme);
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}
