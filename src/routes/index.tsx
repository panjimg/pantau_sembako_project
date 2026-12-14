import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";

import { CompareDialog } from "@/components/dashboard/CompareDialog";
import { DashboardFooter } from "@/components/dashboard/DashboardFooter";
import { DashboardIntro } from "@/components/dashboard/DashboardIntro";
import { Header } from "@/components/dashboard/Header";
import { MoversPanel } from "@/components/dashboard/MoversPanel";
import { PriceTable } from "@/components/dashboard/PriceTable";
import { ProvinceRankings } from "@/components/dashboard/ProvinceRankings";
import { ShoppingCalculator } from "@/components/dashboard/ShoppingCalculator";
import { SummaryCards } from "@/components/dashboard/SummaryCards";
import { TrendChart } from "@/components/dashboard/TrendChart";
import { useRecentRegions } from "@/hooks/use-recent-regions";
import {
  dashboardDefaults,
  dashboardSearchSchema,
  type DashboardSearch,
} from "@/lib/dashboard-search";
import { requestNearestProvince } from "@/lib/geolocation";
import { getGeolocationMessage } from "@/lib/geolocation-messages";
import { commodities } from "@/lib/market-data";

export const Route = createFileRoute("/")({
  validateSearch: (search) => dashboardSearchSchema.parse(search),
  head: () => ({
    meta: [
      { title: "PantauSembako — Harga Bahan Pokok Hari Ini" },
      {
        name: "description",
        content:
          "Pantau harga bahan pokok, tren harian, dan perbandingan wilayah dalam satu dashboard yang mudah dibaca.",
      },
      { property: "og:title", content: "PantauSembako — Harga Bahan Pokok Hari Ini" },
      {
        property: "og:description",
        content:
          "Pantau harga bahan pokok, tren harian, dan perbandingan wilayah dalam satu dashboard yang mudah dibaca.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Index,
});

function Index() {
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [locationMessage, setLocationMessage] = useState<string | null>(null);
  const navigate = useNavigate({ from: "/" });
  const search = Route.useSearch();
  const location = search.wilayah ?? dashboardDefaults.wilayah;
  const selectedId = search.komoditas ?? dashboardDefaults.komoditas;
  const range = search.rentang ?? dashboardDefaults.rentang;
  const filter = search.filter ?? dashboardDefaults.filter;
  const query = search.q ?? dashboardDefaults.q;
  const sort = search.urutkan ?? dashboardDefaults.urutkan;
  const category = search.kategori ?? dashboardDefaults.kategori;
  const selectedCommodity = commodities.find((item) => item.id === selectedId) ?? commodities[0];
  const { recentIds, addRecentRegion } = useRecentRegions();

  function updateSearch(key: keyof DashboardSearch, value: string) {
    const nextValue = value === dashboardDefaults[key] ? undefined : value;
    void navigate({
      replace: key === "q",
      search: (previous) => ({ ...previous, [key]: nextValue }),
    });
  }

  function handleLocationChange(regionId: string) {
    addRecentRegion(regionId);
    setLocationMessage(null);
    updateSearch("wilayah", regionId);
  }

  async function handleUseMyLocation() {
    setIsLocating(true);
    try {
      const result = await requestNearestProvince();
      const message = getGeolocationMessage(result);
      setLocationMessage(message);
      if (result.ok) {
        addRecentRegion(result.region.id);
        updateSearch("wilayah", result.region.id);
        toast.success(message);
      } else {
        toast.error(message);
      }
    } finally {
      setIsLocating(false);
    }
  }

  if (!selectedCommodity) return null;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header
        location={location}
        onLocationChange={handleLocationChange}
        onCompare={() => setIsCompareOpen(true)}
        recentIds={recentIds}
        onUseMyLocation={() => void handleUseMyLocation()}
        isLocating={isLocating}
      />
      <main id="atas" className="mx-auto max-w-7xl px-4 pb-14 pt-7 sm:px-6 sm:pt-10 lg:px-8">
        <DashboardIntro
          location={location}
          onLocationChange={handleLocationChange}
          selectedCommodityId={selectedCommodity.id}
          onCommodityChange={(value) => updateSearch("komoditas", value)}
          recentIds={recentIds}
          onUseMyLocation={() => void handleUseMyLocation()}
          isLocating={isLocating}
          locationMessage={locationMessage}
        />
        <SummaryCards location={location} />
        <section
          id="tren"
          className="mb-8 grid scroll-mt-24 gap-4 lg:grid-cols-[minmax(0,1.8fr)_minmax(290px,0.82fr)]"
        >
          <TrendChart
            commodity={selectedCommodity}
            location={location}
            range={range}
            onRangeChange={(value) => updateSearch("rentang", value)}
          />
          <MoversPanel location={location} onSelect={(value) => updateSearch("komoditas", value)} />
        </section>
        <ProvinceRankings
          commodity={selectedCommodity}
          selectedLocation={location}
          onSelectRegion={handleLocationChange}
        />
        <PriceTable
          location={location}
          selectedId={selectedId}
          selectedCommodity={selectedCommodity}
          filter={filter}
          search={query}
          category={category}
          sort={sort}
          onSelect={(value) => updateSearch("komoditas", value)}
          onFilterChange={(value) => updateSearch("filter", value)}
          onSearchChange={(value) => updateSearch("q", value)}
          onCategoryChange={(value) => updateSearch("kategori", value)}
          onSortChange={(value) => updateSearch("urutkan", value)}
        />
        <ShoppingCalculator location={location} />
        <DashboardFooter />
      </main>
      <CompareDialog
        open={isCompareOpen}
        onOpenChange={setIsCompareOpen}
        commodity={selectedCommodity}
        location={location}
        range={range}
        recentIds={recentIds}
      />
    </div>
  );
}
