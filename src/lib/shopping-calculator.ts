import { commodities, getPriceForLocation, locations } from "@/lib/market-data";

export type ShoppingListItem = {
  commodityId: string;
  quantity: number;
};

export function calculateShoppingTotals(items: ShoppingListItem[], selectedLocation: string) {
  const lineItems = items.flatMap((item) => {
    const commodity = commodities.find((entry) => entry.id === item.commodityId);
    if (!commodity || !Number.isFinite(item.quantity) || item.quantity <= 0) return [];

    const unitPrice = getPriceForLocation(commodity.price, selectedLocation);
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

  const locationTotals = locations.map((location) => ({
    location,
    total: lineItems.reduce(
      (total, item) => total + getPriceForLocation(item.commodity.price, location) * item.quantity,
      0,
    ),
  }));
  const currentTotal =
    locationTotals.find((entry) => entry.location === selectedLocation)?.total ?? 0;
  const projectedTotal = lineItems.reduce((total, item) => total + item.projectedSubtotal, 0);

  return { lineItems, currentTotal, projectedTotal, locationTotals };
}
