import { ShoppingBasket } from "lucide-react";

import { ChangeBadge } from "@/components/dashboard/ChangeBadge";
import { commodities, getDailyChangeExtremes } from "@/lib/market-data";
import { getCommodityPriceForRegion } from "@/lib/region-prices";
import { formatPrice } from "@/lib/format";

export function SummaryCards({ location }: { location: string }) {
  const { biggestIncrease, biggestDecrease } = getDailyChangeExtremes(commodities);

  return (
    <section className="mb-6 grid gap-3 sm:grid-cols-3" aria-label="Ringkasan perubahan harga">
      <SummaryCard
        label="Harga paling banyak naik"
        commodity={biggestIncrease}
        location={location}
      />
      <SummaryCard
        label="Harga paling banyak turun"
        commodity={biggestDecrease}
        location={location}
      />
      <div className="flex min-h-28 items-center justify-between rounded-md border border-border bg-card px-4 py-4 sm:px-5">
        <div>
          <p className="text-xs font-semibold uppercase text-muted-foreground">
            Komoditas dipantau
          </p>
          <p className="mt-2 font-display text-2xl font-extrabold tabular-nums">
            {commodities.length}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">bahan pokok utama</p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-md bg-secondary text-primary">
          <ShoppingBasket className="size-5" aria-hidden="true" />
        </span>
      </div>
    </section>
  );
}

function SummaryCard({
  label,
  commodity,
  location,
}: {
  label: string;
  commodity: (typeof commodities)[number] | undefined;
  location: string;
}) {
  if (!commodity) return null;

  return (
    <div className="flex min-h-28 items-center justify-between gap-4 rounded-md border border-border bg-card px-4 py-4 sm:px-5">
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase text-muted-foreground">{label}</p>
        <p className="mt-2 truncate text-sm font-semibold">{commodity.name}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {formatPrice(getCommodityPriceForRegion(commodity, location))} / {commodity.unit}
        </p>
      </div>
      <ChangeBadge value={commodity.dailyChange} />
    </div>
  );
}
