import { ArrowRight, LocateFixed } from "lucide-react";

import { CommoditySelector } from "@/components/dashboard/CommoditySelector";
import { RegionCombobox } from "@/components/dashboard/RegionCombobox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function DashboardIntro({
  location,
  onLocationChange,
  selectedCommodityId,
  onCommodityChange,
  recentIds = [],
  onUseMyLocation,
  isLocating = false,
  locationMessage,
}: {
  location: string;
  onLocationChange: (location: string) => void;
  selectedCommodityId: string;
  onCommodityChange: (commodityId: string) => void;
  recentIds?: string[] | undefined;
  onUseMyLocation?: (() => void) | undefined;
  isLocating?: boolean | undefined;
  locationMessage?: string | null | undefined;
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
        {locationMessage && (
          <p
            className="mt-2 text-xs font-medium text-muted-foreground"
            role="status"
            aria-live="polite"
          >
            {locationMessage}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:hidden">
        <div className="flex items-center gap-2">
          <RegionCombobox
            value={location}
            onValueChange={onLocationChange}
            recentIds={recentIds}
            onUseMyLocation={onUseMyLocation}
            isLocating={isLocating}
            ariaLabel="Pilih wilayah"
            className="min-w-0 flex-1 bg-card"
          />
          {onUseMyLocation && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={onUseMyLocation}
              disabled={isLocating}
              aria-label="Gunakan lokasi saya"
              title="Gunakan lokasi saya"
            >
              <LocateFixed className="size-4 text-primary" aria-hidden="true" />
            </Button>
          )}
        </div>
        <CommoditySelector
          value={selectedCommodityId}
          onValueChange={onCommodityChange}
          className="w-full bg-card"
        />
      </div>

      <div className="hidden items-center gap-3 sm:flex">
        <CommoditySelector
          value={selectedCommodityId}
          onValueChange={onCommodityChange}
          className="w-[205px]"
        />
        {onUseMyLocation && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={onUseMyLocation}
            disabled={isLocating}
          >
            <LocateFixed className="size-4 text-primary" aria-hidden="true" />
            {isLocating ? "Mencari lokasi..." : "Gunakan lokasi saya"}
          </Button>
        )}
        <a
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
          href="#harga"
        >
          Lihat daftar harga <ArrowRight className="size-4" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
