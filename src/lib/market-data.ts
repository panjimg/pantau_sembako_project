import { getCommodityPriceForRegion, getRegionCommodityFactor } from "@/lib/region-prices";
import { getRegionById, regions, resolveRegionId } from "@/lib/regions";

export const trendRanges = ["7 hari", "30 hari", "3 bulan", "1 tahun"] as const;
export type TrendRange = (typeof trendRanges)[number];

export type Commodity = {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: "kg" | "liter";
  dailyChange: number;
  weeklyChange: number;
};

export const locations = regions.map((region) => region.id);

export const commodities: Commodity[] = [
  {
    id: "beras-premium",
    name: "Beras premium",
    category: "Beras",
    price: 15400,
    unit: "kg",
    dailyChange: 0.8,
    weeklyChange: 1.6,
  },
  {
    id: "beras-medium",
    name: "Beras medium",
    category: "Beras",
    price: 13200,
    unit: "kg",
    dailyChange: 0.4,
    weeklyChange: 1.1,
  },
  {
    id: "minyak-curah",
    name: "Minyak goreng curah",
    category: "Minyak",
    price: 17200,
    unit: "liter",
    dailyChange: 1.4,
    weeklyChange: 2.8,
  },
  {
    id: "minyak-kemasan",
    name: "Minyak goreng kemasan",
    category: "Minyak",
    price: 19100,
    unit: "liter",
    dailyChange: -0.5,
    weeklyChange: -1.2,
  },
  {
    id: "gula-pasir",
    name: "Gula pasir",
    category: "Pokok",
    price: 18100,
    unit: "kg",
    dailyChange: 0.3,
    weeklyChange: 0.9,
  },
  {
    id: "telur-ayam",
    name: "Telur ayam",
    category: "Protein",
    price: 29200,
    unit: "kg",
    dailyChange: 1.7,
    weeklyChange: 3.1,
  },
  {
    id: "daging-ayam",
    name: "Daging ayam",
    category: "Protein",
    price: 36800,
    unit: "kg",
    dailyChange: -1.2,
    weeklyChange: -2.3,
  },
  {
    id: "daging-sapi",
    name: "Daging sapi",
    category: "Protein",
    price: 138000,
    unit: "kg",
    dailyChange: 0.6,
    weeklyChange: 1.4,
  },
  {
    id: "cabai-merah",
    name: "Cabai merah keriting",
    category: "Bumbu",
    price: 41500,
    unit: "kg",
    dailyChange: 3.8,
    weeklyChange: 8.2,
  },
  {
    id: "cabai-rawit",
    name: "Cabai rawit merah",
    category: "Bumbu",
    price: 57000,
    unit: "kg",
    dailyChange: -2.4,
    weeklyChange: -5.7,
  },
  {
    id: "bawang-merah",
    name: "Bawang merah",
    category: "Bumbu",
    price: 37500,
    unit: "kg",
    dailyChange: 0.6,
    weeklyChange: 1.8,
  },
  {
    id: "bawang-putih",
    name: "Bawang putih",
    category: "Bumbu",
    price: 40200,
    unit: "kg",
    dailyChange: -0.4,
    weeklyChange: -1.1,
  },
  {
    id: "kedelai",
    name: "Kedelai",
    category: "Pokok",
    price: 12800,
    unit: "kg",
    dailyChange: 0,
    weeklyChange: 0.7,
  },
  {
    id: "tepung-terigu",
    name: "Tepung terigu",
    category: "Pokok",
    price: 12100,
    unit: "kg",
    dailyChange: -0.1,
    weeklyChange: -0.4,
  },
];

export function getPriceForLocation(priceOrCommodity: number | Commodity, location: string) {
  const regionId =
    getRegionById(location)?.id ??
    (regions.some((r) => r.nama === location) ? resolveRegionId(location) : undefined);

  if (typeof priceOrCommodity !== "number") {
    return getCommodityPriceForRegion(priceOrCommodity, regionId ?? "nasional");
  }

  if (!regionId) return priceOrCommodity;
  const factor = getRegionCommodityFactor(regionId, "beras-premium");
  return Math.round((priceOrCommodity * factor) / 100) * 100;
}

export function getDailyChangeExtremes(items: Commodity[]) {
  const increases = items.filter((item) => item.dailyChange > 0);
  const decreases = items.filter((item) => item.dailyChange < 0);

  return {
    biggestIncrease: increases.sort((left, right) => right.dailyChange - left.dailyChange)[0],
    biggestDecrease: decreases.sort((left, right) => left.dailyChange - right.dailyChange)[0],
  };
}

export function getTrendSeries(commodity: Commodity, range: TrendRange, location: string) {
  const today = new Date();
  const labelsByRange: Record<TrendRange, string[]> = {
    "7 hari": ["1", "2", "3", "4", "5", "6", "7"],
    "30 hari": ["1", "4", "8", "12", "16", "20", "24", "27", "30"],
    "3 bulan": Array.from({ length: 12 }, (_, index) => `Mgg ${index + 1}`),
    "1 tahun": Array.from({ length: 12 }, (_, index) =>
      new Intl.DateTimeFormat("id-ID", { month: "short" }).format(
        new Date(today.getFullYear(), today.getMonth() - 11 + index, 1),
      ),
    ),
  };
  const pattern = [0.45, -0.72, 0.25, 0.86, -0.38, 0.1, -0.58, 0.62, -0.14, 0.34, -0.45, 0.18];
  const labels = labelsByRange[range];
  const seed = commodity.id.length % pattern.length;
  const currentPrice = getCommodityPriceForRegion(commodity, resolveRegionId(location));

  return labels.map((label, index) => {
    const progress = index / Math.max(labels.length - 1, 1);
    const wiggle = pattern[(index + seed) % pattern.length] ?? 0;
    const direction = commodity.dailyChange / 100;
    const movement = wiggle / 100 + direction * (progress - 1) * 2;

    return {
      label,
      price: index === labels.length - 1 ? currentPrice : Math.round(currentPrice * (1 + movement)),
    };
  });
}
