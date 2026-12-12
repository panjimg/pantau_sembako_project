import { describe, expect, it } from "vitest";

import { commodities, getPriceForLocation } from "@/lib/market-data";
import { calculateShoppingTotals } from "@/lib/shopping-calculator";

describe("shopping calculator", () => {
  it("calculates current totals by region and compounds weekly changes for four weeks", () => {
    const commodity = commodities.find((item) => item.id === "beras-medium");
    if (!commodity) throw new Error("Expected fixture commodity to exist");

    const totals = calculateShoppingTotals([{ commodityId: commodity.id, quantity: 2 }], "Bandung");
    const unitPrice = getPriceForLocation(commodity.price, "Bandung");

    expect(totals.currentTotal).toBe(unitPrice * 2);
    expect(
      totals.locationTotals.find((entry) => entry.location === "Rata-rata Nasional")?.total,
    ).toBe(commodity.price * 2);
    expect(totals.projectedTotal).toBe(
      unitPrice * 2 * Math.pow(1 + commodity.weeklyChange / 100, 4),
    );
  });

  it("ignores invalid and unknown items", () => {
    const totals = calculateShoppingTotals(
      [
        { commodityId: "not-a-commodity", quantity: 1 },
        { commodityId: "beras-medium", quantity: 0 },
      ],
      "Bandung",
    );

    expect(totals.lineItems).toEqual([]);
    expect(totals.currentTotal).toBe(0);
    expect(totals.projectedTotal).toBe(0);
  });
});
