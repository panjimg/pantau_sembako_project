import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronRight,
  ChevronsUpDown,
  Clock,
  LocateFixed,
  MapPin,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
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
  getProvinceParent,
  getRegionById,
  getRegionOrDefault,
  getRegenciesForProvince,
  getProvinces,
  isRegency,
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
  /** Tampilkan daftar langsung di dalam halaman (tanpa portal), cocok saat dipakai di dalam dialog. */
  inline?: boolean | undefined;
};

const provinces = getProvinces();
const provincesByPulau = pulauGroups
  .map((pulau) => ({
    pulau,
    items: provinces.filter((province) => province.pulau === pulau),
  }))
  .filter((group) => group.items.length > 0);

const regencyCountByProvince = new Map(
  provinces.map((province) => [province.id, getRegenciesForProvince(province.id).length]),
);

const searchTextByRegion = new Map(
  regions.map((region) => {
    const parent = region.provinsiId ? getRegionById(region.provinsiId) : undefined;
    return [
      region.id,
      `${region.nama} ${region.pulau} ${parent?.nama ?? ""} ${region.tipe}`.toLocaleLowerCase(
        "id-ID",
      ),
    ] as const;
  }),
);

const searchResultLimit = 60;

function RegionTypeBadge({ region }: { region: Region }) {
  if (!isRegency(region)) return null;
  return (
    <Badge variant="outline" className="px-1.5 py-0 text-[10px] font-normal">
      {region.tipe === "kota" ? "Kota" : "Kab."}
    </Badge>
  );
}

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
  inline = false,
}: RegionComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [provinceId, setProvinceId] = useState<string | null>(null);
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

  const activeProvince = provinceId ? getRegionById(provinceId) : undefined;
  const activeRegencies = activeProvince ? getRegenciesForProvince(activeProvince.id) : [];

  const normalizedQuery = query.trim().toLocaleLowerCase("id-ID");
  const searchResults = useMemo(() => {
    if (!normalizedQuery) return { items: [] as Region[], total: 0 };
    const matches = regions.filter((region) =>
      searchTextByRegion.get(region.id)?.includes(normalizedQuery),
    );
    return { items: matches.slice(0, searchResultLimit), total: matches.length };
  }, [normalizedQuery]);

  function isRegionSelected(regionId: string) {
    if (isMulti) return selectedValues.includes(regionId);
    return value === regionId;
  }

  function isSelectionFull(regionId: string) {
    return isMulti && !isRegionSelected(regionId) && (selectedValues?.length ?? 0) >= maxSelected;
  }

  function handleSelect(regionId: string) {
    if (isMulti) {
      onToggleValue(regionId);
      return;
    }
    onValueChange?.(regionId);
    setOpen(false);
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setQuery("");
      setProvinceId(null);
    }
  }

  function openProvince(regionId: string) {
    setQuery("");
    setProvinceId(regionId);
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
      onClick={inline ? () => handleOpenChange(!open) : undefined}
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

  const regionItem = (
    region: Region,
    options?: { showParent?: boolean; showDrilldown?: boolean },
  ) => {
    const selected = isRegionSelected(region.id);
    const disabled = isSelectionFull(region.id);
    const parent = region.provinsiId ? getRegionById(region.provinsiId) : undefined;

    return (
      <CommandItem
        key={region.id}
        value={`region ${region.id}`}
        disabled={disabled}
        onSelect={() => handleSelect(region.id)}
        className={isMobile ? "py-2.5" : undefined}
      >
        <Check
          className={cn("size-4 shrink-0 text-primary", selected ? "opacity-100" : "opacity-0")}
          aria-hidden="true"
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate">{region.nama}</span>
          {options?.showParent && parent && (
            <span className="truncate text-[11px] text-muted-foreground">{parent.nama}</span>
          )}
        </span>
        <RegionTypeBadge region={region} />
        {options?.showDrilldown && (
          <button
            type="button"
            aria-label={`Lihat kabupaten/kota di ${region.nama}`}
            title={`Lihat kabupaten/kota di ${region.nama}`}
            className="-mr-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-background/70 hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              openProvince(region.id);
            }}
            onPointerDown={(event) => event.stopPropagation()}
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </button>
        )}
      </CommandItem>
    );
  };

  const listContent = (
    <Command className="rounded-none sm:rounded-md" shouldFilter={false}>
      <CommandInput
        placeholder="Cari provinsi, kabupaten, atau kota..."
        value={query}
        onValueChange={setQuery}
      />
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
      <CommandList className={isMobile ? "max-h-[58vh]" : "max-h-[340px]"}>
        {normalizedQuery ? (
          <>
            {searchResults.items.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                Wilayah tidak ditemukan.
              </div>
            ) : (
              <CommandGroup heading={`Hasil pencarian (${searchResults.total})`}>
                {searchResults.items.map((region) =>
                  regionItem(region, {
                    showParent: Boolean(region.provinsiId),
                    showDrilldown: region.tipe === "provinsi",
                  }),
                )}
              </CommandGroup>
            )}
            {searchResults.total > searchResults.items.length && (
              <p className="px-3 py-2 text-[11px] leading-4 text-muted-foreground">
                Menampilkan {searchResults.items.length} dari {searchResults.total} hasil. Persempit
                kata pencarian untuk melihat wilayah lainnya.
              </p>
            )}
          </>
        ) : activeProvince ? (
          <>
            <div className="border-b px-2 py-1.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-2 text-xs font-medium"
                onClick={() => setProvinceId(null)}
              >
                <ArrowLeft className="size-3.5" aria-hidden="true" />
                Kembali ke daftar provinsi
              </Button>
            </div>
            <CommandGroup heading={`Kabupaten/kota di ${activeProvince.nama}`}>
              <CommandItem
                value={`region ${activeProvince.id}`}
                onSelect={() => handleSelect(activeProvince.id)}
                className={isMobile ? "py-2.5" : undefined}
              >
                <Check
                  className={cn(
                    "size-4 shrink-0 text-primary",
                    isRegionSelected(activeProvince.id) ? "opacity-100" : "opacity-0",
                  )}
                  aria-hidden="true"
                />
                <span className="flex-1 truncate font-medium">Seluruh {activeProvince.nama}</span>
                <Badge variant="secondary" className="px-1.5 py-0 text-[10px] font-normal">
                  Provinsi
                </Badge>
              </CommandItem>
              {activeRegencies.map((region) => regionItem(region))}
            </CommandGroup>
          </>
        ) : (
          <>
            <CommandGroup heading="Nasional">
              {regionItem(getRegionOrDefault("nasional"))}
            </CommandGroup>

            {recentRegions.length > 0 && (
              <>
                <CommandSeparator />
                <CommandGroup heading="Terakhir dipilih">
                  {recentRegions.map((region) => {
                    const selected = isRegionSelected(region.id);
                    const parent = region.provinsiId ? getProvinceParent(region) : undefined;
                    return (
                      <CommandItem
                        key={`recent-${region.id}`}
                        value={`recent ${region.id}`}
                        disabled={isSelectionFull(region.id)}
                        onSelect={() => handleSelect(region.id)}
                        className={isMobile ? "py-2.5" : undefined}
                      >
                        <Clock
                          className="size-3.5 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <span className="flex min-w-0 flex-1 flex-col">
                          <span className="truncate">{region.nama}</span>
                          {parent && parent.id !== region.id && (
                            <span className="truncate text-[11px] text-muted-foreground">
                              {parent.nama}
                            </span>
                          )}
                        </span>
                        <RegionTypeBadge region={region} />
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
              </>
            )}

            {provincesByPulau.map(({ pulau, items }) => (
              <CommandGroup key={pulau} heading={pulau}>
                {items.map((province) =>
                  regionItem(province, {
                    showDrilldown: (regencyCountByProvince.get(province.id) ?? 0) > 0,
                  }),
                )}
              </CommandGroup>
            ))}
          </>
        )}
      </CommandList>
    </Command>
  );

  if (inline) {
    return (
      <div className="relative">
        {triggerButton}
        {open && (
          <div className="absolute right-0 top-[calc(100%+0.5rem)] z-40 w-[330px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-md border border-border bg-popover shadow-lg">
            {listContent}
          </div>
        )}
      </div>
    );
  }

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={handleOpenChange}>
        <DrawerTrigger asChild>{triggerButton}</DrawerTrigger>
        <DrawerContent className="max-h-[85vh]">
          <DrawerHeader className="pb-2 text-left">
            <DrawerTitle className="text-base">Pilih wilayah</DrawerTitle>
            <DrawerDescription className="text-xs">
              Cari dari {provinces.length} provinsi dan {regions.filter(isRegency).length}{" "}
              kabupaten/kota.
            </DrawerDescription>
          </DrawerHeader>
          <div className="pb-4">{listContent}</div>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
      <PopoverContent className="w-[330px] p-0" align="start">
        {listContent}
      </PopoverContent>
    </Popover>
  );
}
