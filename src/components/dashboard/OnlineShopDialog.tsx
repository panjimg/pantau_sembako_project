import { useState } from "react";
import { ExternalLink, ShoppingBag, ShoppingBasket, Store } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Commodity } from "@/lib/market-data";

function getMarketplaces(commodity: Commodity) {
  const keyword = encodeURIComponent(commodity.name);

  return [
    {
      id: "shopee",
      name: "Shopee",
      description: `Cari ${commodity.name.toLocaleLowerCase("id-ID")} di Shopee`,
      logoClassName: "bg-[#ee4d2d]",
      icon: ShoppingBag,
      url: `https://shopee.co.id/search?keyword=${keyword}`,
    },
    {
      id: "tokopedia",
      name: "Tokopedia",
      description: `Cari ${commodity.name.toLocaleLowerCase("id-ID")} di Tokopedia`,
      logoClassName: "bg-[#03ac0e]",
      icon: Store,
      url: `https://www.tokopedia.com/search?q=${keyword}`,
    },
  ];
}

export function OnlineShopDialog({ commodity }: { commodity: Commodity }) {
  const [open, setOpen] = useState(false);
  const marketplaces = getMarketplaces(commodity);

  return (
    <>
      <Button
        variant="outline"
        size="sm"
        className="w-full sm:w-auto"
        onClick={() => setOpen(true)}
      >
        <ShoppingBasket aria-hidden="true" />
        Cek harga online
        <ExternalLink aria-hidden="true" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display text-xl">Cek harga online</DialogTitle>
            <DialogDescription>
              {commodity.name} per {commodity.unit}. Pilih marketplace untuk melihat harga dan
              penjual yang tersedia.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-2">
            {marketplaces.map((marketplace) => {
              const Icon = marketplace.icon;
              return (
                <a
                  key={marketplace.id}
                  href={marketplace.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="group flex items-center gap-3 rounded-lg border border-border bg-card p-3 transition-colors hover:border-primary/50 hover:bg-secondary/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-md text-white ${marketplace.logoClassName}`}
                    aria-hidden="true"
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold">{marketplace.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">
                      {marketplace.description}
                    </span>
                  </span>
                  <ExternalLink
                    className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary"
                    aria-hidden="true"
                  />
                </a>
              );
            })}
          </div>

          <p className="text-xs leading-5 text-muted-foreground">
            Tautan membuka halaman pencarian toko di tab baru. Harga, stok, dan ongkos kirim
            mengikuti informasi dari masing-masing marketplace.
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
