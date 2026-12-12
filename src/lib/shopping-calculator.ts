import { commodities } from "@/lib/market-data";
import { getCommodityPriceForRegion } from "@/lib/region-prices";
import { getRegionName } from "@/lib/regions";

export type ShoppingListItem = {
  commodityId: string;
  quantity: number;
};

const comparisonBenchmarkIds = [
  "nasional",
  "dki-jakarta",
  "jawa-barat",
  "jawa-timur",
  "sulawesi-selatan",
];

export function calculateShoppingTotals(items: ShoppingListItem[], selectedLocation: string) {
  const lineItems = items.flatMap((item) => {
    const commodity = commodities.find((entry) => entry.id === item.commodityId);
    if (!commodity || !Number.isFinite(item.quantity) || item.quantity <= 0) return [];

    const unitPrice = getCommodityPriceForRegion(commodity, selectedLocation);
    const projectedUnitPrice =
      unitPrice * Math.pow(Math.max(0, 1 + commodity.weeklyChange / 100), 4);

    return [
      {
        ...item,
        commodity,
        unitPrice,
        subtotal: unitPrice * item.quantity,
        projectedSubtotal: projectedUnitPrice * item.quantity,
      },
    ];
  });

  const comparedIds = Array.from(new Set([selectedLocation, ...comparisonBenchmarkIds])).slice(
    0,
    5,
  );

  const locationTotals = comparedIds.map((location) => ({
    location,
    name: getRegionName(location),
    total: lineItems.reduce(
      (total, item) => total + getCommodityPriceForRegion(item.commodity, location) * item.quantity,
      0,
    ),
  }));
  const currentTotal =
    locationTotals.find((entry) => entry.location === selectedLocation)?.total ?? 0;
  const projectedTotal = lineItems.reduce((total, item) => total + item.projectedSubtotal, 0);

  return { lineItems, currentTotal, projectedTotal, locationTotals };
}
