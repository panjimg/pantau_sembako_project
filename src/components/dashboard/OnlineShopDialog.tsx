import { useState } from "react";
import { ExternalLink, ShoppingBasket } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Commodity } from "@/lib/market-data";

export function OnlineShopDialog({ commodity }: { commodity: Commodity }) {
  const [open, setOpen] = useState(false);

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
            <DialogTitle className="font-display text-xl">Belanja online</DialogTitle>
            <DialogDescription>
              Tautan toko untuk {commodity.name.toLocaleLowerCase("id-ID")} belum tersedia pada
              pratinjau ini.
            </DialogDescription>
          </DialogHeader>
          <div className="flex items-start gap-3 rounded-md bg-secondary/65 p-4">
            <ShoppingBasket className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
            <p className="text-sm leading-6 text-muted-foreground">
              Harga di toko online akan ditampilkan setelah sumber belanja terhubung.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
