import { useMemo } from "react";
import { Search } from "lucide-react";

import { CommodityRow } from "@/components/dashboard/CommodityRow";
import { OnlineShopDialog } from "@/components/dashboard/OnlineShopDialog";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  categoryFilters,
  filterCommodities,
  priceFilters,
  sortOptions,
  type CommodityCategory,
  type PriceFilter,
  type PriceSort,
} from "@/lib/commodity-filter";
import { commodities, type Commodity } from "@/lib/market-data";
import { getRegionName } from "@/lib/regions";
import { useFavorites } from "@/hooks/use-favorites";

export function PriceTable({
  location,
  selectedId,
  selectedCommodity,
  filter,
  search,
  category,
  sort,
  onSelect,
  onFilterChange,
  onSearchChange,
  onCategoryChange,
  onSortChange,
}: {
  location: string;
  selectedId: string;
  selectedCommodity: Commodity;
  filter: PriceFilter;
  search: string;
  category: CommodityCategory;
  sort: PriceSort;
  onSelect: (commodityId: string) => void;
  onFilterChange: (filter: PriceFilter) => void;
  onSearchChange: (search: string) => void;
  onCategoryChange: (category: CommodityCategory) => void;
  onSortChange: (sort: PriceSort) => void;
}) {
  const { favoriteIds, toggleFavorite } = useFavorites();
  const visibleCommodities = useMemo(
    () =>
      filterCommodities(commodities, {
        filter,
        search,
        favoriteIds,
        category,
        sort,
        location,
      }),
    [category, favoriteIds, filter, location, search, sort],
  );

  return (
    <section
      id="harga"
      className="scroll-mt-24 rounded-md border border-border bg-card"
      aria-labelledby="prices-title"
    >
      <div className="flex flex-col gap-4 border-b border-border px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 id="prices-title" className="font-display text-lg font-bold">
              Daftar harga bahan pokok
            </h2>
            <Badge variant="outline" className="font-medium">
              {getRegionName(location)}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Pilih komoditas untuk melihat grafik dan kisaran harganya.
          </p>
        </div>
        <div className="relative w-full sm:max-w-xs">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            aria-label="Cari bahan pokok"
            className="h-10 pl-9"
            placeholder="Cari bahan pokok..."
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-col gap-3 border-b border-border px-4 py-3 sm:px-6">
        <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
          <Tabs
            className="min-w-0 max-w-full"
            value={filter}
            onValueChange={(value) => {
              const nextFilter = priceFilters.find((item) => item === value);
              if (nextFilter) onFilterChange(nextFilter);
            }}
          >
            <TabsList className="h-9 w-full min-w-0 max-w-full justify-start overflow-x-auto sm:w-auto">
              {priceFilters.map((item) => (
                <TabsTrigger key={item} value={item} className="px-4 text-xs">
                  {item}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
          <div className="flex flex-wrap gap-2">
            <Select
              value={category}
              onValueChange={(value) => {
                const nextCategory = categoryFilters.find((item) => item === value);
                if (nextCategory) onCategoryChange(nextCategory);
              }}
            >
              <SelectTrigger aria-label="Filter kategori" className="w-[150px] bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categoryFilters.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item === "Semua" ? "Semua kategori" : item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={sort}
              onValueChange={(value) => {
                const nextSort = sortOptions.find((item) => item === value);
                if (nextSort) onSortChange(nextSort);
              }}
            >
              <SelectTrigger aria-label="Urutkan harga" className="w-[210px] bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Menampilkan {visibleCommodities.length} komoditas
        </p>
      </div>

      <div className="divide-y divide-border">
        {visibleCommodities.map((item) => (
          <CommodityRow
            key={item.id}
            commodity={item}
            location={location}
            selected={item.id === selectedId}
            onClick={() => onSelect(item.id)}
            isFavorite={favoriteIds.includes(item.id)}
            onToggleFavorite={() => toggleFavorite(item.id)}
          />
        ))}
        {visibleCommodities.length === 0 && (
          <div className="px-4 py-12 text-center sm:px-6">
            <Search className="mx-auto size-5 text-muted-foreground" aria-hidden="true" />
            <p className="mt-3 text-sm font-semibold">Bahan pokok tidak ditemukan</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Coba kata kunci lain atau ubah filter harga.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 rounded-b-md bg-secondary/45 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="text-xs leading-5 text-muted-foreground">
          Angka pada halaman ini adalah data contoh untuk pratinjau desain.
        </p>
        <OnlineShopDialog commodity={selectedCommodity} />
      </div>
    </section>
  );
}
