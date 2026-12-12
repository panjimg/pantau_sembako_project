import { useMemo, useState } from "react";
import { ArrowDownRight, ArrowUpRight, Map as MapIcon } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";
import type { Commodity } from "@/lib/market-data";
import {
  getCheapestAndPriciestProvinces,
  getProvincePriceRankings,
  type RegionPriceRank,
} from "@/lib/region-prices";
import { cn } from "@/lib/utils";

function getRelativePriceTone(diffPercent: number) {
  if (diffPercent <= -5) {
    return {
      fill: "#10b981",
      label: "Lebih murah",
      badgeClass: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    };
  }
  if (diffPercent <= 5) {
    return {
      fill: "#0ea5e9",
      label: "Dekat nasional",
      badgeClass: "border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300",
    };
  }
  if (diffPercent <= 15) {
    return {
      fill: "#f59e0b",
      label: "Lebih mahal",
      badgeClass: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    };
  }
  return {
    fill: "#ef4444",
    label: "Jauh lebih mahal",
    badgeClass: "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  };
}

function projectToSvg(lat: number, lng: number) {
  // Indonesia bounding box: lng 94.5..141.5, lat 6.2..-11.2
  const x = ((lng - 94.5) / (141.5 - 94.5)) * 740 + 30;
  const y = ((6.2 - lat) / (6.2 - -11.2)) * 240 + 25;
  return { x, y };
}

function RankList({
  title,
  items,
  tone,
  selectedLocation,
  onSelectRegion,
}: {
  title: string;
  items: RegionPriceRank[];
  tone: "cheapest" | "priciest";
  selectedLocation: string;
  onSelectRegion: (regionId: string) => void;
}) {
  return (
    <div className="rounded-md border border-border bg-card p-4 sm:p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {tone === "cheapest" ? (
            <ArrowDownRight
              className="size-4 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
          ) : (
            <ArrowUpRight className="size-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          )}
          <h3 className="font-display text-base font-bold">{title}</h3>
        </div>
        <Badge variant="outline" className="text-[11px] font-normal">
          5 provinsi
        </Badge>
      </div>
      <ol className="divide-y divide-border">
        {items.map((entry, index) => {
          const isSelected = selectedLocation === entry.region.id;
          return (
            <li key={entry.region.id}>
              <button
                type="button"
                onClick={() => onSelectRegion(entry.region.id)}
                className={cn(
                  "flex w-full items-center justify-between gap-3 py-2.5 text-left transition-colors hover:text-primary",
                  isSelected && "font-semibold text-primary",
                )}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="w-4 text-xs font-semibold text-muted-foreground tabular-nums">
                    {index + 1}.
                  </span>
                  <span className="truncate text-sm">{entry.region.nama}</span>
                </span>
                <span className="shrink-0 text-right">
                  <span className="block text-sm font-semibold tabular-nums">
                    {formatPrice(entry.price)}
                  </span>
                  <span className="block text-[11px] text-muted-foreground tabular-nums">
                    {entry.differenceFromNational > 0 ? "+" : ""}
                    {entry.differenceFromNational.toLocaleString("id-ID", {
                      maximumFractionDigits: 1,
                    })}
                    % vs nasional
                  </span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export function ProvinceRankings({
  commodity,
  selectedLocation,
  onSelectRegion,
}: {
  commodity: Commodity;
  selectedLocation: string;
  onSelectRegion: (regionId: string) => void;
}) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const { cheapest, priciest } = useMemo(
    () => getCheapestAndPriciestProvinces(commodity, 5),
    [commodity],
  );
  const allProvinces = useMemo(() => getProvincePriceRankings(commodity), [commodity]);

  const activePreview = useMemo(() => {
    const targetId = hoveredId ?? selectedLocation;
    return allProvinces.find((entry) => entry.region.id === targetId) ?? allProvinces[0];
  }, [allProvinces, hoveredId, selectedLocation]);

  return (
    <section aria-labelledby="province-ranking-title" className="mb-8 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="province-ranking-title" className="font-display text-lg font-bold">
            Peringkat provinsi · {commodity.name}
          </h2>
          <p className="text-xs text-muted-foreground sm:text-sm">
            Perbandingan 38 provinsi per {commodity.unit} (ilustrasi). Klik provinsi untuk memilih.
          </p>
        </div>
        <Badge variant="secondary">Pratinjau data</Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <RankList
          title="5 Provinsi Termurah"
          items={cheapest}
          tone="cheapest"
          selectedLocation={selectedLocation}
          onSelectRegion={onSelectRegion}
        />
        <RankList
          title="5 Provinsi Termahal"
          items={priciest}
          tone="priciest"
          selectedLocation={selectedLocation}
          onSelectRegion={onSelectRegion}
        />
      </div>

      <div className="rounded-md border border-border bg-card p-4 sm:p-5">
        <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <MapIcon className="size-4 text-primary" aria-hidden="true" />
            <h3 className="font-display text-base font-bold">Peta harga relatif Indonesia</h3>
          </div>
          {activePreview && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold">{activePreview.region.nama}:</span>
              <span className="font-bold tabular-nums">{formatPrice(activePreview.price)}</span>
              <Badge
                variant="outline"
                className={getRelativePriceTone(activePreview.differenceFromNational).badgeClass}
              >
                {activePreview.differenceFromNational > 0 ? "+" : ""}
                {activePreview.differenceFromNational.toLocaleString("id-ID", {
                  maximumFractionDigits: 1,
                })}
                % vs nasional
              </Badge>
            </div>
          )}
        </div>

        <div className="overflow-hidden rounded-md border border-border/70 bg-secondary/30 p-2">
          <svg
            viewBox="0 0 800 290"
            className="h-auto w-full"
            role="img"
            aria-label={`Peta harga relatif ${commodity.name} di 38 provinsi Indonesia`}
          >
            {/* Label kelompok pulau */}
            <text x="95" y="95" fontSize="11" fill="currentColor" opacity="0.35" fontWeight="600">
              Sumatera
            </text>
            <text x="240" y="242" fontSize="11" fill="currentColor" opacity="0.35" fontWeight="600">
              Jawa
            </text>
            <text x="315" y="105" fontSize="11" fill="currentColor" opacity="0.35" fontWeight="600">
              Kalimantan
            </text>
            <text x="445" y="105" fontSize="11" fill="currentColor" opacity="0.35" fontWeight="600">
              Sulawesi
            </text>
            <text x="395" y="255" fontSize="11" fill="currentColor" opacity="0.35" fontWeight="600">
              Bali &amp; Nusa Tenggara
            </text>
            <text x="565" y="105" fontSize="11" fill="currentColor" opacity="0.35" fontWeight="600">
              Maluku
            </text>
            <text x="680" y="145" fontSize="11" fill="currentColor" opacity="0.35" fontWeight="600">
              Papua
            </text>

            {allProvinces.map((entry) => {
              if (entry.region.lat === undefined || entry.region.lng === undefined) return null;
              const { x, y } = projectToSvg(entry.region.lat, entry.region.lng);
              const tone = getRelativePriceTone(entry.differenceFromNational);
              const isSelected = selectedLocation === entry.region.id;
              const isHovered = hoveredId === entry.region.id;

              return (
                <g
                  key={entry.region.id}
                  className="cursor-pointer"
                  onMouseEnter={() => setHoveredId(entry.region.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onClick={() => onSelectRegion(entry.region.id)}
                >
                  <title>
                    {entry.region.nama}: {formatPrice(entry.price)} (
                    {entry.differenceFromNational > 0 ? "+" : ""}
                    {entry.differenceFromNational.toLocaleString("id-ID", {
                      maximumFractionDigits: 1,
                    })}
                    %)
                  </title>
                  <circle
                    cx={x}
                    cy={y}
                    r={isSelected || isHovered ? 9.5 : 7}
                    fill={tone.fill}
                    fillOpacity={isSelected || isHovered ? 1 : 0.85}
                    stroke={isSelected ? "var(--foreground)" : "var(--background)"}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                </g>
              );
            })}
          </svg>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
            Lebih murah (&le; -5%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-sky-500" aria-hidden="true" />
            Dekat nasional (-5% s/d +5%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-amber-500" aria-hidden="true" />
            Lebih mahal (+5% s/d +15%)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="size-2.5 rounded-full bg-rose-500" aria-hidden="true" />
            Jauh lebih mahal (&gt; +15%)
          </span>
        </div>
      </div>
    </section>
  );
}
