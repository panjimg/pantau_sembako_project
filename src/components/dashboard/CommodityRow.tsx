import { Minus, Star, TrendingDown, TrendingUp } from "lucide-react";

import { ChangeBadge } from "@/components/dashboard/ChangeBadge";
import { OnlineShopDialog } from "@/components/dashboard/OnlineShopDialog";
import { formatPrice } from "@/lib/format";
import type { Commodity } from "@/lib/market-data";
import { getCommodityPriceForRegion } from "@/lib/region-prices";

export function CommodityRow({
  commodity,
  location,
  selected,
  onClick,
  isFavorite,
  onToggleFavorite,
}: {
  commodity: Commodity;
  location: string;
  selected: boolean;
  onClick: () => void;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}) {
  const icon =
    commodity.dailyChange > 0 ? (
      <TrendingUp className="size-4" aria-hidden="true" />
    ) : commodity.dailyChange < 0 ? (
      <TrendingDown className="size-4" aria-hidden="true" />
    ) : (
      <Minus className="size-4" aria-hidden="true" />
    );
  const iconColor =
    commodity.dailyChange > 0
      ? "bg-market-up-soft text-market-up"
      : commodity.dailyChange < 0
        ? "bg-market-down-soft text-market-down"
        : "bg-muted text-muted-foreground";

  return (
    <div
      className={`grid grid-cols-[minmax(0,1fr)_auto] items-stretch transition-colors hover:bg-secondary/50 ${selected ? "bg-secondary/45" : ""}`}
    >
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selected}
        className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 px-4 py-3.5 text-left sm:grid-cols-[minmax(0,1fr)_minmax(110px,0.45fr)_minmax(120px,0.45fr)] sm:gap-4 sm:px-6"
      >
        <span className="flex min-w-0 items-center gap-3">
          <span
            className={`flex size-9 shrink-0 items-center justify-center rounded-md ${iconColor}`}
          >
            {icon}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{commodity.name}</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">
              {commodity.category} · per {commodity.unit}
            </span>
          </span>
        </span>
        <span className="text-right sm:text-left">
          <span className="block text-sm font-bold tabular-nums">
            {formatPrice(getCommodityPriceForRegion(commodity, location))}
          </span>
          <span className="mt-0.5 block text-xs text-muted-foreground sm:hidden">
            Harga hari ini
          </span>
        </span>
        <span className="col-span-2 flex items-center justify-between sm:col-span-1 sm:justify-self-end">
          <span className="text-xs text-muted-foreground sm:hidden">Perubahan harian</span>
          <ChangeBadge value={commodity.dailyChange} />
        </span>
      </button>
      <div className="flex items-center gap-1 pr-2">
        <OnlineShopDialog commodity={commodity} location={location} />
        <button
          type="button"
          className="inline-flex size-10 shrink-0 self-center items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={
            isFavorite
              ? `Hapus ${commodity.name} dari favorit`
              : `Tambahkan ${commodity.name} ke favorit`
          }
          aria-pressed={isFavorite}
          onClick={onToggleFavorite}
        >
          <Star
            aria-hidden="true"
            className={`size-4 ${isFavorite ? "fill-current text-primary" : ""}`}
          />
        </button>
      </div>
    </div>
  );
}
