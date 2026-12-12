import { ArrowRight, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { locations } from "@/lib/market-data";

export function DashboardIntro({
  location,
  onLocationChange,
}: {
  location: string;
  onLocationChange: (location: string) => void;
}) {
  return (
    <section className="mb-7 flex flex-col justify-between gap-5 sm:mb-8 sm:flex-row sm:items-end">
      <div className="max-w-2xl">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <Badge
            variant="outline"
            className="border-market-signal/40 bg-market-signal/10 text-foreground"
          >
            <span className="mr-1.5 size-1.5 rounded-full bg-market-signal" />
            Pratinjau data
          </Badge>
          <span className="text-xs text-muted-foreground">
            Contoh tampilan, belum terhubung ke sumber harga resmi
          </span>
        </div>
        <h1 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">
          Harga bahan pokok hari ini
        </h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
          Pantau perubahan harga dan temukan pilihan belanja yang lebih hemat.
        </p>
      </div>
      <div className="flex items-center gap-2 sm:hidden">
        <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
        <Select value={location} onValueChange={onLocationChange}>
          <SelectTrigger aria-label="Pilih wilayah" className="min-w-0 flex-1 bg-card">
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
      <a
        className="hidden items-center gap-2 text-sm font-semibold text-primary hover:underline sm:inline-flex"
        href="#harga"
      >
        Lihat daftar harga <ArrowRight className="size-4" aria-hidden="true" />
      </a>
    </section>
  );
}
