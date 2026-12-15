import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/components/dashboard/theme-context";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Tombol ikon untuk berpindah antara mode terang dan gelap. */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const label = isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap";

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className={cn("size-9 bg-background shadow-none", className)}
      aria-label={label}
      title={label}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? (
        <Sun className="size-4" aria-hidden="true" />
      ) : (
        <Moon className="size-4" aria-hidden="true" />
      )}
    </Button>
  );
}
