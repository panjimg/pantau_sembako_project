import { ShoppingBasket } from "lucide-react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { commodities } from "@/lib/market-data";
import { cn } from "@/lib/utils";

export function CommoditySelector({
  value,
  onValueChange,
  className,
}: {
  value: string;
  onValueChange: (commodityId: string) => void;
  className?: string;
}) {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger
        aria-label="Pilih komoditas"
        className={cn("gap-2 bg-background font-medium shadow-none", className)}
      >
        <div className="flex min-w-0 items-center gap-2">
          <ShoppingBasket className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <SelectValue className="min-w-0 truncate" />
        </div>
      </SelectTrigger>
      <SelectContent className="max-h-[320px]">
        {commodities.map((commodity) => (
          <SelectItem key={commodity.id} value={commodity.id}>
            {commodity.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
