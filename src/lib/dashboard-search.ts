import { z } from "zod";

import { categoryFilters, priceFilters, sortOptions } from "@/lib/commodity-filter";
import { commodities, locations, trendRanges } from "@/lib/market-data";

const commodityIds = commodities.map((commodity) => commodity.id);

export const dashboardDefaults = {
  komoditas: "beras-medium",
  wilayah: locations[0],
  rentang: "30 hari",
  filter: "Semua",
  q: "",
  urutkan: "Nama A–Z",
  kategori: "Semua",
} as const;

export const dashboardSearchSchema = z.object({
  komoditas: z
    .string()
    .refine((id) => commodityIds.includes(id))
    .optional()
    .catch(undefined),
  wilayah: z.enum(locations).optional().catch(undefined),
  rentang: z.enum(trendRanges).optional().catch(undefined),
  filter: z.enum(priceFilters).optional().catch(undefined),
  q: z.string().optional().catch(undefined),
  urutkan: z.enum(sortOptions).optional().catch(undefined),
  kategori: z.enum(categoryFilters).optional().catch(undefined),
});

export type DashboardSearch = z.infer<typeof dashboardSearchSchema>;
