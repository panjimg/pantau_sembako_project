import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Calculator, Plus, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ChangeBadge } from "@/components/dashboard/ChangeBadge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useShoppingList } from "@/hooks/use-shopping-list";
import { formatPrice } from "@/lib/format";
import { commodities } from "@/lib/market-data";
import { getRegionName } from "@/lib/regions";
import { calculateShoppingTotals, type ShoppingListItem } from "@/lib/shopping-calculator";

export function ShoppingCalculator({ location }: { location: string }) {
  const { items, isLoaded, addItem, updateQuantity, removeItem } = useShoppingList();
  const [selectedCommodityId, setSelectedCommodityId] = useState(commodities[0]?.id ?? "");
  const [quantity, setQuantity] = useState("1");
  const selectedCommodity = commodities.find((item) => item.id === selectedCommodityId);
  const totals = useMemo(() => calculateShoppingTotals(items, location), [items, location]);
  const otherLocationTotals = totals.locationTotals
    .filter((entry) => entry.location !== location)
    .sort((left, right) => left.total - right.total);
  const projectedDifference = totals.projectedTotal - totals.currentTotal;
  const projectedChange =
    totals.currentTotal > 0 ? (projectedDifference / totals.currentTotal) * 100 : 0;
  const parsedQuantity = Number(quantity);

  function handleAddItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedCommodity || !Number.isFinite(parsedQuantity) || parsedQuantity <= 0) return;

    addItem(selectedCommodity.id, parsedQuantity);
    setQuantity("1");
  }

  return (
    <section
      id="kalkulator"
      className="mb-8 scroll-mt-24 rounded-md border border-border bg-card p-4 sm:p-6"
      aria-labelledby="shopping-calculator-title"
      aria-busy={!isLoaded}
    >
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary text-primary">
            <Calculator className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2 id="shopping-calculator-title" className="font-display text-lg font-bold">
              Hitung belanja bulanan
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Susun daftar kebutuhan dan bandingkan estimasi total berdasarkan wilayah.
            </p>
          </div>
        </div>
        <Badge variant="secondary">Pratinjau data</Badge>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="rounded-md border border-border p-4">
          <h3 className="text-sm font-semibold">Daftar belanja</h3>
          <form
            className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px_auto] sm:items-end"
            onSubmit={handleAddItem}
          >
            <div className="space-y-1.5">
              <label htmlFor="shopping-commodity" className="text-xs font-medium">
                Komoditas
              </label>
              <Select value={selectedCommodityId} onValueChange={setSelectedCommodityId}>
                <SelectTrigger id="shopping-commodity" aria-label="Pilih komoditas belanja">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {commodities.map((commodity) => (
                    <SelectItem key={commodity.id} value={commodity.id}>
                      {commodity.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="shopping-quantity" className="text-xs font-medium">
                Jumlah ({selectedCommodity?.unit ?? "kg"})
              </label>
              <Input
                id="shopping-quantity"
                aria-label={`Jumlah dalam ${selectedCommodity?.unit ?? "kg"}`}
                type="number"
                min="0.1"
                step="0.1"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </div>
            <Button
              type="submit"
              className="gap-1.5"
              disabled={
                !selectedCommodity || !Number.isFinite(parsedQuantity) || parsedQuantity <= 0
              }
            >
              <Plus className="size-4" aria-hidden="true" />
              Tambahkan
            </Button>
          </form>

          <div className="mt-4 divide-y divide-border rounded-md border border-border">
            {!isLoaded ? (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                Memuat daftar belanja...
              </p>
            ) : totals.lineItems.length > 0 ? (
              totals.lineItems.map((item) => (
                <ShoppingListRow
                  key={item.commodityId}
                  item={item}
                  onQuantityChange={(nextQuantity) =>
                    updateQuantity(item.commodityId, nextQuantity)
                  }
                  onRemove={() => removeItem(item.commodityId)}
                />
              ))
            ) : (
              <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                Belum ada komoditas. Tambahkan kebutuhan belanja untuk melihat estimasi.
              </p>
            )}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Daftar tersimpan otomatis di perangkat ini.
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-md border border-border p-4" aria-live="polite">
            <p className="text-xs font-medium text-muted-foreground">
              Estimasi total di {getRegionName(location)}
            </p>
            <p className="mt-1 font-display text-2xl font-extrabold tabular-nums">
              {isLoaded ? formatPrice(totals.currentTotal) : "Memuat..."}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">
              Berdasarkan harga per satuan dan jumlah pada daftar belanja.
            </p>
          </div>

          <div className="rounded-md border border-border p-4">
            <h3 className="text-sm font-semibold">Perbandingan total di wilayah lain</h3>
            {!isLoaded ? (
              <p className="mt-2 text-sm text-muted-foreground">Memuat daftar belanja...</p>
            ) : totals.lineItems.length > 0 ? (
              <ul className="mt-2 divide-y divide-border">
                {otherLocationTotals.map((entry) => (
                  <li
                    key={entry.location}
                    className="flex items-center justify-between gap-4 py-2 text-sm"
                  >
                    <span className="text-muted-foreground">{entry.name}</span>
                    <span className="font-semibold tabular-nums">{formatPrice(entry.total)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                Tambahkan komoditas untuk membandingkan wilayah.
              </p>
            )}
          </div>

          <div className="rounded-md border border-border bg-secondary/35 p-4">
            <h3 className="text-sm font-semibold">Perkiraan dampak tren 4 minggu</h3>
            {!isLoaded ? (
              <p className="mt-2 text-sm text-muted-foreground">Memuat estimasi...</p>
            ) : items.length > 0 ? (
              <>
                <p className="mt-2 font-display text-xl font-extrabold tabular-nums">
                  {formatPrice(totals.projectedTotal)}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <ChangeBadge value={projectedChange} suffix="dalam 4 minggu" />
                  <span className="text-xs text-muted-foreground">
                    {projectedDifference > 0
                      ? `Total diperkirakan naik ${formatPrice(projectedDifference)}.`
                      : projectedDifference < 0
                        ? `Total diperkirakan turun ${formatPrice(Math.abs(projectedDifference))}.`
                        : "Total diperkirakan tetap."}
                  </span>
                </div>
                <p className="mt-2 text-xs text-muted-foreground">
                  Perkiraan menerapkan perubahan mingguan setiap komoditas selama empat minggu.
                </p>
              </>
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                Tambahkan komoditas untuk menghitung perkiraan perubahan harga.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function ShoppingListRow({
  item,
  onQuantityChange,
  onRemove,
}: {
  item: ReturnType<typeof calculateShoppingTotals>["lineItems"][number];
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}) {
  const [quantityDraft, setQuantityDraft] = useState(String(item.quantity));

  useEffect(() => {
    setQuantityDraft(String(item.quantity));
  }, [item.quantity]);

  function commitQuantity() {
    const quantity = Number(quantityDraft);
    if (Number.isFinite(quantity) && quantity > 0) {
      onQuantityChange(quantity);
      setQuantityDraft(String(quantity));
    } else {
      setQuantityDraft(String(item.quantity));
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-3 py-3">
      <div className="min-w-[140px] flex-1">
        <p className="text-sm font-semibold">{item.commodity.name}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          {formatPrice(item.unitPrice)} / {item.commodity.unit} · Subtotal{" "}
          {formatPrice(item.subtotal)}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Input
          aria-label={`Jumlah ${item.commodity.name} dalam ${item.commodity.unit}`}
          className="h-9 w-24"
          type="number"
          min="0.1"
          step="0.1"
          value={quantityDraft}
          onChange={(event) => setQuantityDraft(event.target.value)}
          onBlur={commitQuantity}
        />
        <span className="w-8 text-xs text-muted-foreground">{item.commodity.unit}</span>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={`Hapus ${item.commodity.name} dari daftar belanja`}
          onClick={onRemove}
        >
          <Trash2 className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
