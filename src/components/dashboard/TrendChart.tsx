import { useMemo, useState } from "react";
import { MessageCircle, Share2 } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChangeBadge } from "@/components/dashboard/ChangeBadge";
import { formatPrice } from "@/lib/format";
import { getTrendSeries, type Commodity, type TrendRange, trendRanges } from "@/lib/market-data";
import { getCommodityPriceForRegion } from "@/lib/region-prices";
import { getRegionName } from "@/lib/regions";
import { toast } from "sonner";

export function TrendChart({
  commodity,
  location,
  range,
  onRangeChange,
}: {
  commodity: Commodity;
  location: string;
  range: TrendRange;
  onRangeChange: (range: TrendRange) => void;
}) {
  const trend = useMemo(
    () => getTrendSeries(commodity, range, location),
    [commodity, location, range],
  );
  const currentPrice = getCommodityPriceForRegion(commodity, location);
  const average = Math.round(trend.reduce((total, point) => total + point.price, 0) / trend.length);
  const low = Math.min(...trend.map((point) => point.price));
  const high = Math.max(...trend.map((point) => point.price));
  const [isTableVisible, setIsTableVisible] = useState(false);

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Tautan disalin");
    } catch (error) {
      console.error("Gagal menyalin tautan PantauSembako.", error);
      toast.error("Tautan gagal disalin");
    }
  }

  function shareToWhatsApp() {
    const message = `Pantau harga ${commodity.name} di PantauSembako: ${window.location.href}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <div className="rounded-md border border-border bg-card p-4 sm:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-lg font-bold">Tren harga</h2>
            <Badge variant="secondary" className="font-medium">
              {getRegionName(location)}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {commodity.name} · per {commodity.unit}
          </p>
        </div>
        <div className="flex w-full min-w-0 flex-wrap items-center gap-2">
          <Tabs
            className="min-w-0 max-w-full"
            value={range}
            onValueChange={(value) => {
              const nextRange = trendRanges.find((item) => item === value);
              if (nextRange) onRangeChange(nextRange);
            }}
          >
            <TabsList className="h-9 w-full min-w-0 max-w-full justify-start overflow-x-auto sm:w-auto">
              {trendRanges.map((item) => (
                <TabsTrigger key={item} value={item} className="px-2.5 text-xs sm:px-3">
                  {item}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <Button type="button" variant="outline" size="sm" onClick={copyShareLink}>
            <Share2 aria-hidden="true" />
            Bagikan
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={shareToWhatsApp}>
            <MessageCircle aria-hidden="true" />
            WhatsApp
          </Button>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">Harga saat ini</p>
          <p className="mt-1 font-display text-3xl font-extrabold tabular-nums sm:text-4xl">
            {formatPrice(currentPrice)}
          </p>
        </div>
        <ChangeBadge value={commodity.dailyChange} suffix="hari ini" />
      </div>

      <div className="mt-4 flex justify-end">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          aria-expanded={isTableVisible}
          aria-controls={isTableVisible ? "trend-data-table" : undefined}
          onClick={() => setIsTableVisible((visible) => !visible)}
        >
          {isTableVisible ? "Sembunyikan tabel" : "Lihat sebagai tabel"}
        </Button>
      </div>
      {isTableVisible ? (
        <div
          id="trend-data-table"
          className="mt-2 max-h-64 overflow-auto rounded-md border border-border"
          tabIndex={0}
          aria-label={`Data tren harga ${commodity.name}`}
        >
          <table className="w-full text-sm">
            <caption className="sr-only">
              Data tren harga {commodity.name} untuk {range}
            </caption>
            <thead className="sticky top-0 bg-secondary text-left">
              <tr>
                <th scope="col" className="px-4 py-2 font-semibold">
                  Periode
                </th>
                <th scope="col" className="px-4 py-2 text-right font-semibold">
                  Harga
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {trend.map((point) => (
                <tr key={point.label}>
                  <th scope="row" className="px-4 py-2 text-left font-medium">
                    {point.label}
                  </th>
                  <td className="px-4 py-2 text-right tabular-nums">{formatPrice(point.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div
          className="mt-4 h-56 w-full sm:h-64"
          role="img"
          aria-label={`Grafik tren harga ${commodity.name} untuk ${range}`}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 8, right: 4, left: -18, bottom: 0 }}>
              <defs>
                <linearGradient id="priceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--market-down)" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="var(--market-down)" stopOpacity={0} />
                </linearGradient>
              </defs>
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
                width={44}
              />
              <Tooltip
                formatter={(value) => [formatPrice(Number(value ?? 0)), "Harga"]}
                labelFormatter={(label) => `Periode ${label}`}
                contentStyle={{
                  borderRadius: 8,
                  borderColor: "var(--border)",
                  backgroundColor: "var(--card)",
                  color: "var(--foreground)",
                }}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke="var(--market-down)"
                strokeWidth={2.5}
                fill="url(#priceFill)"
                activeDot={{ r: 4, strokeWidth: 0 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-3 gap-3 border-t border-border pt-4">
        <TrendMetric label="Rata-rata" price={average} />
        <TrendMetric label="Terendah" price={low} />
        <TrendMetric label="Tertinggi" price={high} />
      </div>
    </div>
  );
}

function TrendMetric({ label, price }: { label: string; price: number }) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-bold tabular-nums">{formatPrice(price)}</p>
    </div>
  );
}
