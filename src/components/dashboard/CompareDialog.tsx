import { useEffect, useMemo, useState } from "react";
import { Check, MapPin } from "lucide-react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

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
import {
  getPriceForLocation,
  getTrendSeries,
  locations,
  type Commodity,
  type TrendRange,
} from "@/lib/market-data";

const chartColors = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)"];
const nationalAverage = "Rata-rata Nasional";

function getDefaultComparisonLocations(location: string) {
  return [location, ...locations.filter((city) => city !== location)].slice(0, 3);
}

export function CompareDialog({
  open,
  onOpenChange,
  commodity,
  location,
  range,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commodity: Commodity;
  location: string;
  range: TrendRange;
}) {
  const [comparisonLocations, setComparisonLocations] = useState(() =>
    getDefaultComparisonLocations(location),
  );
  const rankedLocations = useMemo(
    () =>
      locations
        .map((city) => ({ city, price: getPriceForLocation(commodity.price, city) }))
        .sort((left, right) => left.price - right.price),
    [commodity],
  );
  const nationalPrice = getPriceForLocation(commodity.price, nationalAverage);
  const comparisonSeries = useMemo(
    () =>
      comparisonLocations.map((city, index) => ({
        city,
        key: `region${index}`,
        color: chartColors[index] ?? chartColors[0] ?? "currentColor",
      })),
    [comparisonLocations],
  );
  const trends = useMemo(
    () => comparisonLocations.map((city) => getTrendSeries(commodity, range, city)),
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

  function toggleComparison(city: string) {
    setComparisonLocations((current) => {
      if (current.includes(city)) {
        return current.length > 1 ? current.filter((entry) => entry !== city) : current;
      }
      if (current.length >= 3) return current;
      return [...current, city];
    });
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-5xl">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2">
            <DialogTitle className="font-display text-xl">
              Bandingkan harga antarwilayah
            </DialogTitle>
            <Badge variant="secondary">Pratinjau data</Badge>
          </div>
          <DialogDescription>
            {commodity.name} · per {commodity.unit}. Data masih berupa ilustrasi.
          </DialogDescription>
        </DialogHeader>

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
                {rankedLocations.map(({ city, price }, index) => {
                  const difference = ((price - nationalPrice) / nationalPrice) * 100;
                  const rankLabel =
                    index === 0
                      ? "Termurah"
                      : index === rankedLocations.length - 1
                        ? "Termahal"
                        : null;

                  return (
                    <tr key={city}>
                      <td className="px-4 py-3 tabular-nums">{index + 1}</td>
                      <th scope="row" className="px-4 py-3 text-left font-medium">
                        <span className="inline-flex flex-wrap items-center gap-2">
                          <MapPin className="size-3.5 text-muted-foreground" aria-hidden="true" />
                          {city}
                          {rankLabel && <Badge variant="outline">{rankLabel}</Badge>}
                        </span>
                      </th>
                      <td className="px-4 py-3 text-right font-semibold tabular-nums">
                        {formatPrice(price)}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        <span className="font-semibold">
                          {difference > 0 ? "+" : ""}
                          {difference.toLocaleString("id-ID", { maximumFractionDigits: 1 })}%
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
              Garis menunjukkan harga per {commodity.unit}; pilih 1–3 wilayah untuk dibandingkan.
            </p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {locations.map((city) => {
              const isSelected = comparisonLocations.includes(city);

              return (
                <Button
                  key={city}
                  type="button"
                  variant={isSelected ? "default" : "outline"}
                  size="sm"
                  aria-pressed={isSelected}
                  disabled={!isSelected && comparisonLocations.length >= 3}
                  onClick={() => toggleComparison(city)}
                >
                  {isSelected && <Check aria-hidden="true" />}
                  {city}
                </Button>
              );
            })}
          </div>
          <div
            className="mt-3 h-64 w-full"
            role="img"
            aria-label={`Grafik garis harga ${commodity.name} untuk ${comparisonLocations.join(", ")} selama ${range}`}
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
                    name={series.city}
                    stroke={series.color}
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 4, strokeWidth: 0 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
          <ul className="flex flex-wrap gap-x-4 gap-y-2" aria-label="Legenda grafik wilayah">
            {comparisonSeries.map((series) => (
              <li key={series.key} className="inline-flex items-center gap-2 text-xs">
                <span
                  className="size-2.5 rounded-full"
                  style={{ backgroundColor: series.color }}
                  aria-hidden="true"
                />
                {series.city}
              </li>
            ))}
          </ul>
        </section>
      </DialogContent>
    </Dialog>
  );
}
