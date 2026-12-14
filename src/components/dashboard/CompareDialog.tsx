import { useEffect, useMemo, useState } from "react";
import { MapPin, X } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { RegionCombobox } from "@/components/dashboard/RegionCombobox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { formatPrice } from "@/lib/format";
import { getTrendSeries, type Commodity, type TrendRange } from "@/lib/market-data";
import { getRegionPriceRanking } from "@/lib/region-prices";
import { getRegionName } from "@/lib/regions";

const chartColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)"];
const defaultComparisonPool = ["nasional", "dki-jakarta", "jawa-barat", "papua"];

function getDefaultComparisonLocations(location: string) {
  return [location, ...defaultComparisonPool.filter((id) => id !== location)].slice(0, 3);
}

export function CompareDialog({
  open,
  onOpenChange,
  commodity,
  location,
  range,
  recentIds = [],
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commodity: Commodity;
  location: string;
  range: TrendRange;
  recentIds?: string[];
}) {
  const [comparisonLocations, setComparisonLocations] = useState(() =>
    getDefaultComparisonLocations(location),
  );

  const rankedLocations = useMemo(
    () => getRegionPriceRanking(commodity, comparisonLocations),
    [commodity, comparisonLocations],
  );

  const comparisonSeries = useMemo(
    () =>
      comparisonLocations.map((regionId, index) => ({
        regionId,
        name: getRegionName(regionId),
        key: `region${index}`,
        color: chartColors[index] ?? chartColors[0] ?? "currentColor",
      })),
    [comparisonLocations],
  );

  const trends = useMemo(
    () => comparisonLocations.map((regionId) => getTrendSeries(commodity, range, regionId)),
    [comparisonLocations, commodity, range],
  );

  const chartData = useMemo(() => {
    const firstTrend = trends[0] ?? [];
    return firstTrend.map((point, index) => {
      const row: Record<string, string | number> = { label: point.label };
      comparisonSeries.forEach((series, seriesIndex) => {
        const price = trends[seriesIndex]?.[index]?.price;
        if (price !== undefined) row[series.key] = price;
      });
      return row;
    });
  }, [comparisonSeries, trends]);

  useEffect(() => {
    if (open) setComparisonLocations(getDefaultComparisonLocations(location));
  }, [location, open]);

  function toggleComparison(regionId: string) {
    setComparisonLocations((current) => {
      if (current.includes(regionId)) {
        return current.length > 1 ? current.filter((entry) => entry !== regionId) : current;
      }
      if (current.length >= 4) return current;
      return [...current, regionId];
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto [&>*]:min-w-0 sm:max-w-5xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="font-display text-xl">
              Bandingkan harga antarwilayah
            </DialogTitle>
            <Badge variant="secondary">Pratinjau data</Badge>
          </div>
          <DialogDescription>
            {commodity.name} · per {commodity.unit}. Pilih hingga 4 wilayah untuk dibandingkan.
          </DialogDescription>
        </DialogHeader>

        <section aria-labelledby="compare-region-picker-title" className="space-y-3">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 id="compare-region-picker-title" className="text-sm font-semibold">
                Wilayah yang dibandingkan ({comparisonLocations.length}/4)
              </h3>
              <p className="text-xs text-muted-foreground">
                Tambah atau hapus wilayah melalui pencarian di bawah.
              </p>
            </div>
            <RegionCombobox
              selectedValues={comparisonLocations}
              onToggleValue={toggleComparison}
              maxSelected={4}
              recentIds={recentIds}
              ariaLabel="Pilih wilayah untuk dibandingkan"
              triggerLabel={`Pilih wilayah (${comparisonLocations.length}/4)`}
              className="w-full sm:w-[250px]"
              inline
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {comparisonSeries.map((series) => (
              <Badge
                key={series.regionId}
                variant="secondary"
                className="gap-1.5 py-1 pl-2.5 pr-1.5 text-xs font-medium"
              >
                <span
                  className="size-2 rounded-full"
                  style={{ backgroundColor: series.color }}
                  aria-hidden="true"
                />
                {series.name}
                {comparisonLocations.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="size-4 rounded-full p-0 hover:bg-transparent"
                    aria-label={`Hapus ${series.name} dari perbandingan`}
                    onClick={() => toggleComparison(series.regionId)}
                  >
                    <X className="size-3" aria-hidden="true" />
                  </Button>
                )}
              </Badge>
            ))}
          </div>
        </section>

        <section aria-labelledby="region-ranking-title">
          <h3 id="region-ranking-title" className="text-sm font-semibold">
            Peringkat harga wilayah
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            Diurutkan dari termurah ke termahal. Selisih dihitung terhadap harga rata-rata nasional.
          </p>
          <div className="mt-3 overflow-x-auto rounded-md border border-border">
            <table className="w-full min-w-[620px] text-sm">
              <thead className="bg-secondary/65 text-left">
                <tr>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Peringkat
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Wilayah
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    Harga per {commodity.unit}
                  </th>
                  <th scope="col" className="px-4 py-3 text-right font-semibold">
                    Selisih dari rata-rata nasional
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rankedLocations.map(({ region, price, differenceFromNational }, index) => {
                  const rankLabel =
                    rankedLocations.length >= 2
                      ? index === 0
                        ? "Termurah"
                        : index === rankedLocations.length - 1
                          ? "Termahal"
                          : null
                      : null;

                  return (
                    <tr key={region.id}>
                      <td className="px-4 py-3 tabular-nums">{index + 1}</td>
                      <th scope="row" className="px-4 py-3 text-left font-medium">
                        <span className="inline-flex flex-wrap items-center gap-2">
                          <MapPin className="size-3.5 text-muted-foreground" aria-hidden="true" />
                          {region.nama}
                          {rankLabel && (
                            <Badge variant={rankLabel === "Termurah" ? "secondary" : "outline"}>
                              {rankLabel}
                            </Badge>
                          )}
                        </span>
                      </th>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">
                        {formatPrice(price)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        <span className="font-semibold">
                          {differenceFromNational > 0 ? "+" : ""}
                          {differenceFromNational.toLocaleString("id-ID", {
                            maximumFractionDigits: 1,
                          })}
                          %
                        </span>
                        <span className="ml-1 text-xs text-muted-foreground">
                          vs rata-rata nasional
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        <section aria-labelledby="regional-trend-title">
          <div className="flex flex-col gap-1">
            <h3 id="regional-trend-title" className="text-sm font-semibold">
              Tren harga per wilayah · {range}
            </h3>
            <p className="text-xs text-muted-foreground">
              Garis menunjukkan harga per {commodity.unit} untuk {comparisonLocations.length}{" "}
              wilayah terpilih.
            </p>
          </div>
          <div
            className="mt-3 h-64 w-full"
            role="img"
            aria-label={`Grafik garis harga ${commodity.name} untuk ${comparisonSeries.map((s) => s.name).join(", ")} selama ${range}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 5" />
                <XAxis
                  dataKey="label"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  dy={8}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "var(--muted-foreground)", fontSize: 11 }}
                  tickFormatter={(value: number) => `${Math.round(value / 1000)} rb`}
                  width={48}
                />
                <Tooltip
                  formatter={(value, name) => [formatPrice(Number(value ?? 0)), String(name)]}
                  labelFormatter={(label) => `Periode ${label}`}
                  contentStyle={{
                    borderRadius: 8,
                    borderColor: "var(--border)",
                    backgroundColor: "var(--card)",
                    color: "var(--foreground)",
                  }}
                />
                {comparisonSeries.map((series) => (
                  <Line
                    key={series.key}
                    type="monotone"
                    dataKey={series.key}
                    name={series.name}
                    stroke={series.color}
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2" aria-label="Legenda grafik wilayah">
            {comparisonSeries.map((series) => (
              <li key={series.key} className="inline-flex items-center gap-2 text-xs">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: series.color }}
                  aria-hidden="true"
                />
                {series.name}
              </li>
            ))}
          </ul>
        </section>
      </DialogContent>
    </Dialog>
  );
}
