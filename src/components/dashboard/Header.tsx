import { BarChart3, MapPin, Sprout } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { MobileNav } from "@/components/dashboard/MobileNav";
import { ThemeSelector } from "@/components/dashboard/ThemeSelector";
import { locations } from "@/lib/market-data";

type HeaderProps = {
  location: string;
  onLocationChange: (location: string) => void;
  onCompare: () => void;
};

export function Header({ location, onLocationChange, onCompare }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background/95 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <a
          className="flex shrink-0 items-center gap-2.5"
          href="#atas"
          aria-label="PantauSembako, beranda"
        >
          <span className="flex size-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Sprout className="size-5" aria-hidden="true" />
          </span>
          <span className="font-display text-base font-extrabold">PantauSembako</span>
        </a>

        <nav className="hidden items-center gap-5 lg:flex" aria-label="Navigasi utama">
          <a
            className="text-sm font-semibold text-foreground transition-colors hover:text-primary"
            href="#harga"
          >
            Harga hari ini
          </a>
          <a
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            href="#tren"
          >
            Tren harga
          </a>
          <a
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
            href="#kalkulator"
          >
            Hitung belanja
          </a>
        </nav>

        <div className="flex items-center gap-2">
          <MobileNav />
          <div className="hidden items-center gap-2 sm:flex">
            <ThemeSelector compact />
            <MapPin className="size-4 text-primary" aria-hidden="true" />
            <Select value={location} onValueChange={onLocationChange}>
              <SelectTrigger
                aria-label="Pilih wilayah"
                className="w-[190px] border-transparent bg-secondary/70 font-medium shadow-none"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {locations.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button aria-label="Bandingkan harga" className="gap-2" size="sm" onClick={onCompare}>
            <BarChart3 aria-hidden="true" />
            <span className="hidden sm:inline">Bandingkan</span>
          </Button>
        </div>
      </div>
    </header>
  );
}
