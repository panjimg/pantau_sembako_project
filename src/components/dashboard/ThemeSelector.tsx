import { Monitor, Moon, Sun } from "lucide-react";

import { useTheme } from "@/components/dashboard/theme-context";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const themeOptions = ["system", "light", "dark"] as const;

export function ThemeSelector({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  const { theme, setTheme } = useTheme();
  const ThemeIcon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;

  return (
    <Select
      value={theme}
      onValueChange={(value) => {
        const nextTheme = themeOptions.find((option) => option === value);
        if (nextTheme) setTheme(nextTheme);
      }}
    >
      <SelectTrigger
        aria-label="Mode tampilan"
        className={compact ? "size-9 justify-center p-0" : className}
      >
        {compact && <ThemeIcon aria-hidden="true" className="size-4" />}
        <SelectValue className={compact ? "sr-only" : undefined} />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="system">Ikut sistem</SelectItem>
        <SelectItem value="light">Terang</SelectItem>
        <SelectItem value="dark">Gelap</SelectItem>
      </SelectContent>
    </Select>
  );
}
