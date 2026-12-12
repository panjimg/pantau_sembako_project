import type { Commodity } from "@/lib/market-data";
import { getCommodityPriceForRegion } from "@/lib/region-prices";

export const priceFilters = ["Semua", "Naik", "Turun", "Stabil", "Favorit"] as const;

export type PriceFilter = (typeof priceFilters)[number];

export const categoryFilters = ["Semua", "Beras", "Minyak", "Pokok", "Protein", "Bumbu"] as const;
export type CommodityCategory = (typeof categoryFilters)[number];

export const sortOptions = [
  "Nama A–Z",
  "Termurah",
  "Termahal",
  "Kenaikan terbesar",
  "Penurunan terbesar",
] as const;
export type PriceSort = (typeof sortOptions)[number];

type FilterOptions = {
  filter: PriceFilter;
  search: string;
  favoriteIds?: string[];
  category?: CommodityCategory;
  sort?: PriceSort;
  location?: string;
};

export function filterCommodities(items: Commodity[], options: FilterOptions) {
  const {
    filter,
    search,
    favoriteIds = [],
    category = "Semua",
    sort = "Nama A–Z",
    location = "nasional",
  } = options;
  const normalizedSearch = search.trim().toLocaleLowerCase("id-ID");

  return items
    .filter((item) => {
      const matchesSearch = item.name.toLocaleLowerCase("id-ID").includes(normalizedSearch);
      const matchesCategory = category === "Semua" || item.category === category;
      const matchesFilter =
        filter === "Semua" ||
        (filter === "Favorit" && favoriteIds.includes(item.id)) ||
        (filter === "Naik" && item.dailyChange > 0) ||
        (filter === "Turun" && item.dailyChange < 0) ||
        (filter === "Stabil" && item.dailyChange === 0);

      return matchesSearch && matchesCategory && matchesFilter;
    })
    .sort((left, right) => {
      switch (sort) {
        case "Termurah":
          return (
            getCommodityPriceForRegion(left, location) - getCommodityPriceForRegion(right, location)
          );
        case "Termahal":
          return (
            getCommodityPriceForRegion(right, location) - getCommodityPriceForRegion(left, location)
          );
        case "Kenaikan terbesar":
          return right.dailyChange - left.dailyChange;
        case "Penurunan terbesar":
          return left.dailyChange - right.dailyChange;
        default:
          return left.name.localeCompare(right.name, "id-ID");
      }
    });
}
