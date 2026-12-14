import { useEffect, useRef, useState, type ReactNode } from "react";

import {
  ThemeContext,
  type ResolvedTheme,
  type ThemePreference,
} from "@/components/dashboard/theme-context";
const storageKey = "pantausembako:theme";

function isThemePreference(value: string | null): value is ThemePreference {
  return value === "light" || value === "dark" || value === "system";
}

function applyTheme(theme: ThemePreference): ResolvedTheme {
  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const isDark = theme === "dark" || (theme === "system" && prefersDark);

  document.documentElement.classList.toggle("dark", isDark);
  document.documentElement.style.colorScheme = isDark ? "dark" : "light";
  return isDark ? "dark" : "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<ThemePreference>("system");
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>("light");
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

      setResolvedTheme(applyTheme(initialTheme));
      if (initialTheme !== theme) setTheme(initialTheme);
      return;
    }

    setResolvedTheme(applyTheme(theme));
    try {
      window.localStorage.setItem(storageKey, theme);
    } catch {
      // Theme selection still works for the current session.
    }
  }, [theme]);

  useEffect(() => {
    if (theme !== "system" || typeof window.matchMedia !== "function") return;

    const colorScheme = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = () => setResolvedTheme(applyTheme("system"));
    colorScheme.addEventListener("change", updateSystemTheme);

    return () => colorScheme.removeEventListener("change", updateSystemTheme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}
