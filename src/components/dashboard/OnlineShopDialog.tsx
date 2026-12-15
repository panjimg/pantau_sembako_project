import { useMemo, useState } from "react";
import { ExternalLink, ShoppingBasket } from "lucide-react";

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
import type { Commodity } from "@/lib/market-data";
import { getCommodityPriceForRegion } from "@/lib/region-prices";
import { getRegionOrDefault } from "@/lib/regions";

const platforms = [
  {
    id: "tokopedia",
    name: "Tokopedia",
    factor: 1.08,
    coverage: "Nasional",
    query: "https://www.tokopedia.com/search?q=",
  },
  {
    id: "shopee",
    name: "Shopee",
    factor: 1.06,
    coverage: "Nasional",
    query: "https://shopee.co.id/search?keyword=",
  },
  {
    id: "blibli",
    name: "Blibli",
    factor: 1.1,
    coverage: "Nasional",
    query: "https://www.blibli.com/search?s=",
  },
  {
    id: "sayurbox",
    name: "Sayurbox",
    factor: 1.14,
    coverage: "Kota besar tertentu",
    query: "https://www.sayurbox.com/search?query=",
  },
  {
    id: "segari",
    name: "Segari",
    factor: 1.12,
    coverage: "Jabodetabek",
    query: "https://segari.id/search?query=",
  },
  {
    id: "astro",
    name: "Astro",
    factor: 1.18,
    coverage: "Jabodetabek/kota besar",
    query: "https://www.astronauts.id/search?query=",
  },
];

export function OnlineShopDialog({
  commodity,
  location,
}: {
  commodity: Commodity;
  location: string;
}) {
  const [open, setOpen] = useState(false);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const region = getRegionOrDefault(location);
  const marketPrice = getCommodityPriceForRegion(commodity, region.id);
  const logistics = region.pulau === "Jawa" ? 1500 : region.pulau === "Nasional" ? 0 : 3500;
  const onlineEstimate = Math.round((marketPrice * 1.08 + logistics) / 100) * 100;
  const availableLocally = region.pulau === "Jawa" || region.tipe === "nasional";
  const listings = useMemo(
    () =>
      platforms
        .filter(
          (platform) => !onlyAvailable || platform.coverage === "Nasional" || availableLocally,
        )
        .map((platform) => ({
          ...platform,
          price: Math.round((marketPrice * platform.factor + logistics) / 100) * 100,
        }))
        .sort((a, b) => a.price - b.price),
    [availableLocally, logistics, marketPrice, onlyAvailable],
  );
  const savings = onlineEstimate - marketPrice;
  const query = `${commodity.name} 1 ${commodity.unit} ${region.nama}`;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="shrink-0 gap-1.5"
        aria-label={`Cek harga online ${commodity.name}`}
        onClick={() => setOpen(true)}
      >
        <ShoppingBasket aria-hidden="true" className="size-4" />{" "}
        <span className="hidden lg:inline">Cek Harga Online</span>
        <span className="lg:hidden">Online</span>
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Cek Harga Online</DialogTitle>
            <DialogDescription>
              {commodity.name} per {commodity.unit} · {region.nama}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-md border p-4">
              <p className="text-xs text-muted-foreground">Harga pasar tradisional</p>
              <p className="mt-1 text-lg font-bold">{formatPrice(marketPrice)}</p>
              <p className="text-xs text-muted-foreground">per {commodity.unit}</p>
            </div>
            <div className="rounded-md border p-4">
              <p className="text-xs text-muted-foreground">Estimasi harga online + biaya wilayah</p>
              <p className="mt-1 text-lg font-bold">{formatPrice(onlineEstimate)}</p>
              <p className="text-xs text-muted-foreground">
                termasuk estimasi ongkir/layanan {formatPrice(logistics)}
              </p>
            </div>
          </div>
          <Badge variant={savings <= 0 ? "secondary" : "outline"} className="w-fit">
            {savings <= 0
              ? `Online lebih hemat sekitar ${formatPrice(Math.abs(savings))}`
              : `Online lebih mahal sekitar ${formatPrice(savings)}`}
          </Badge>
          <p className="text-xs text-muted-foreground">
            Semua angka merupakan estimasi ilustratif, bukan penawaran/harga live. Harga aktual dan
            ongkir bergantung penjual, stok, alamat, dan promo.
          </p>
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(event) => setOnlyAvailable(event.target.checked)}
              className="size-4 accent-primary"
            />
            Hanya yang tersedia di wilayah saya
          </label>
          <div className="space-y-2">
            {listings.map((platform) => (
              <article
                key={platform.id}
                className="flex flex-col gap-2 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold">{platform.name}</p>
                  <p className="text-xs text-muted-foreground">
                    Estimasi {formatPrice(platform.price)} / {commodity.unit} · {platform.coverage}
                  </p>
                </div>
                <Button asChild size="sm" className="shrink-0">
                  <a
                    href={`${platform.query}${encodeURIComponent(query)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Cari di {platform.name}
                    <ExternalLink aria-hidden="true" className="ml-1 size-3.5" />
                  </a>
                </Button>
              </article>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
