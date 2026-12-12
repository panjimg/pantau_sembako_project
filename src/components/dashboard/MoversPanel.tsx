import { CircleHelp, TrendingUp } from "lucide-react";

import { ChangeBadge } from "@/components/dashboard/ChangeBadge";
import { commodities, getDailyChangeExtremes } from "@/lib/market-data";
import { getCommodityPriceForRegion } from "@/lib/region-prices";
import { formatPrice } from "@/lib/format";

export function MoversPanel({
  location,
  onSelect,
}: {
  location: string;
  onSelect: (commodityId: string) => void;
}) {
  const { biggestIncrease, biggestDecrease } = getDailyChangeExtremes(commodities);
  const movers = [biggestIncrease, biggestDecrease].filter((item) => item !== undefined);

  return (
    <aside
      className="rounded-md border border-border bg-card p-4 sm:p-6"
      aria-labelledby="movers-title"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 id="movers-title" className="font-display text-lg font-bold">
            Perubahan terbesar
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Pergerakan harga hari ini</p>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-market-up-soft text-market-up">
          <TrendingUp className="size-4" aria-hidden="true" />
        </span>
      </div>
      <div className="mt-4 divide-y divide-border">
        {movers.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelect(item.id)}
            className="flex w-full items-center justify-between gap-3 py-3.5 text-left transition-colors hover:text-primary"
            aria-label={`Lihat tren ${item.name}`}
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{item.name}</span>
              <span className="mt-0.5 block text-xs text-muted-foreground">
                {formatPrice(getCommodityPriceForRegion(item, location))} / {item.unit}
              </span>
            </span>
            <ChangeBadge value={item.dailyChange} />
          </button>
        ))}
      </div>
      <div className="mt-4 rounded-md bg-secondary/70 p-3.5">
        <div className="flex items-start gap-2.5">
          <CircleHelp className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-xs leading-5 text-muted-foreground">
            Harga naik ditandai merah, sedangkan harga turun ditandai hijau.
          </p>
        </div>
      </div>
    </aside>
  );
}
