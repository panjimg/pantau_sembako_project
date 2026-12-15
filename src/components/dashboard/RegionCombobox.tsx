import { useMemo, useState } from "react";
import { Check, ChevronsUpDown, Clock, LocateFixed, MapPin } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  getRegionById,
  getRegionOrDefault,
  pulauGroups,
  regions,
  type Region,
} from "@/lib/regions";
import { cn } from "@/lib/utils";

type RegionComboboxProps = {
  value?: string | undefined;
  onValueChange?: ((regionId: string) => void) | undefined;
  selectedValues?: string[] | undefined;
  onToggleValue?: ((regionId: string) => void) | undefined;
  maxSelected?: number | undefined;
  recentIds?: string[] | undefined;
  onUseMyLocation?: (() => void) | undefined;
  isLocating?: boolean | undefined;
  triggerLabel?: string | undefined;
  ariaLabel?: string | undefined;
  className?: string | undefined;
};

const regionsByPulau = pulauGroups.map((pulau) => ({
  pulau,
  items: regions.filter((region) => region.pulau === pulau),
}));

export function RegionCombobox({
  value,
  onValueChange,
  selectedValues,
  onToggleValue,
  maxSelected = 4,
  recentIds = [],
  onUseMyLocation,
  isLocating = false,
  triggerLabel,
  ariaLabel = "Pilih wilayah",
  className,
}: RegionComboboxProps) {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const isMulti = Array.isArray(selectedValues) && typeof onToggleValue === "function";

  const selectedRegion = value ? getRegionOrDefault(value) : undefined;
  const recentRegions = useMemo(
    () =>
      recentIds
        .map((id) => getRegionById(id))
        .filter((region): region is Region => Boolean(region))
        .slice(0, 3),
    [recentIds],
  );

  function isRegionSelected(regionId: string) {
    if (isMulti) return selectedValues.includes(regionId);
    return value === regionId;
  }

  function handleSelect(regionId: string) {
    if (isMulti) {
      onToggleValue(regionId);
      return;
    }
    onValueChange?.(regionId);
    setOpen(false);
  }

  const displayLabel =
    triggerLabel ??
    (isMulti
      ? `Pilih wilayah (${selectedValues.length}/${maxSelected})`
      : (selectedRegion?.nama ?? "Pilih wilayah"));

  const triggerButton = (
    <Button
      type="button"
      variant="outline"
      role="combobox"
      aria-expanded={open}
      aria-label={ariaLabel}
      className={cn(
        "justify-between gap-2 border-input bg-background font-medium shadow-none",
        className,
      )}
    >
      <span className="flex min-w-0 items-center gap-2 truncate">
        <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
        <span className="truncate">{displayLabel}</span>
      </span>
      <ChevronsUpDown className="size-4 shrink-0 opacity-50" aria-hidden="true" />
    </Button>
  );

  const listContent = (
    <Command className="rounded-none sm:rounded-md">
      <CommandInput autoFocus placeholder="Cari provinsi atau kota..." />
      {onUseMyLocation && (
        <div className="border-b px-2 py-1.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-xs font-medium text-primary"
            disabled={isLocating}
            onClick={() => {
              onUseMyLocation();
              if (!isMulti) setOpen(false);
            }}
          >
            <LocateFixed className="size-3.5" aria-hidden="true" />
            {isLocating ? "Mencari lokasi terdekat..." : "Gunakan lokasi saya"}
          </Button>
        </div>
      )}
      <CommandList className={isMobile ? "max-h-[58vh]" : "max-h-[320px]"}>
        <CommandEmpty>Wilayah tidak ditemukan.</CommandEmpty>

        {recentRegions.length > 0 && (
          <>
            <CommandGroup heading="Terakhir dipilih">
              {recentRegions.map((region) => {
                const selected = isRegionSelected(region.id);
                const disabled =
                  isMulti && !selected && (selectedValues?.length ?? 0) >= maxSelected;
                return (
                  <CommandItem
                    key={`recent-${region.id}`}
                    value={`recent ${region.nama} ${region.pulau}`}
                    disabled={disabled}
                    onSelect={() => handleSelect(region.id)}
                    className={isMobile ? "py-2.5" : undefined}
                  >
                    <Clock className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    <span className="flex-1 truncate">{region.nama}</span>
                    {region.tipe === "kota" && (
                      <Badge variant="outline" className="px-1.5 py-0 text-[10px] font-normal">
                        Kota
                      </Badge>
                    )}
                    <Check
                      className={cn(
                        "size-4 shrink-0 text-primary",
                        selected ? "opacity-100" : "opacity-0",
                      )}
                      aria-hidden="true"
                    />
                  </CommandItem>
                );
              })}
            </CommandGroup>
            <CommandSeparator />
          </>
        )}

        {regionsByPulau.map(({ pulau, items }) => (
          <CommandGroup key={pulau} heading={pulau}>
            {items.map((region) => {
              const selected = isRegionSelected(region.id);
              const disabled = isMulti && !selected && (selectedValues?.length ?? 0) >= maxSelected;
              return (
                <CommandItem
                  key={region.id}
                  value={`${region.nama} ${region.pulau} ${region.id}`}
                  disabled={disabled}
                  onSelect={() => handleSelect(region.id)}
                  className={isMobile ? "py-2.5" : undefined}
                >
                  <Check
                    className={cn(
                      "size-4 shrink-0 text-primary",
                      selected ? "opacity-100" : "opacity-0",
                    )}
                    aria-hidden="true"
                  />
                  <span className="flex-1 truncate">{region.nama}</span>
                  {region.tipe === "kota" && (
                    <Badge variant="outline" className="px-1.5 py-0 text-[10px] font-normal">
                      Kota
                    </Badge>
                  )}
                </CommandItem>
              );
            })}
          </CommandGroup>
        ))}
      </CommandList>
    </Command>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerTrigger asChild>{triggerButton}</DrawerTrigger>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader className="pb-2 text-left">
            <DrawerTitle className="text-base">Pilih wilayah</DrawerTitle>
            <DrawerDescription className="text-xs">
              Cari dari 38 provinsi, rata-rata nasional, dan kota besar.
            </DrawerDescription>
          </DrawerHeader>
          <div className="pb-4">{listContent}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen} modal={false}>
      <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
      <PopoverContent className="pointer-events-auto w-[310px] p-0" align="start" portal={false}>
        {listContent}
      </PopoverContent>
    </Popover>
  );
}
