import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";

import { ChangeBadge } from "@/components/dashboard/ChangeBadge";
import { filterCommodities } from "@/lib/commodity-filter";
import { dashboardSearchSchema } from "@/lib/dashboard-search";
import { commodities, getPriceForLocation, getTrendSeries } from "@/lib/market-data";

describe("market data", () => {
  it("calculates a rounded price for the selected location", () => {
    expect(getPriceForLocation(15400, "Jakarta Selatan")).toBe(16000);
    expect(getPriceForLocation(15400, "Bandung")).toBe(15100);
    expect(getPriceForLocation(15400, "Unknown")).toBe(15400);
  });

  it("returns the expected point count and current price for each trend range", () => {
    const commodity = commodities[1];
    if (!commodity) throw new Error("Expected fixture commodity to exist");

    const location = "Makassar";
    const ranges = [
      { range: "7 hari", expectedCount: 7 },
      { range: "30 hari", expectedCount: 9 },
      { range: "3 bulan", expectedCount: 12 },
      { range: "1 tahun", expectedCount: 12 },
    ] as const;

    ranges.forEach(({ range, expectedCount }) => {
      const trend = getTrendSeries(commodity, range, location);

      expect(trend).toHaveLength(expectedCount);
      expect(trend.at(-1)?.price).toBe(getPriceForLocation(commodity.price, location));
    });
  });
});

describe("commodity filters", () => {
  it("filters commodities by increase, decrease, and stable changes", () => {
    expect(
      filterCommodities(commodities, { filter: "Naik", search: "" }).every(
        (item) => item.dailyChange > 0,
      ),
    ).toBe(true);
    expect(
      filterCommodities(commodities, { filter: "Turun", search: "" }).every(
        (item) => item.dailyChange < 0,
      ),
    ).toBe(true);
    expect(
      filterCommodities(commodities, { filter: "Stabil", search: "" }).map((item) => item.id),
    ).toEqual(["kedelai"]);
  });

  it("searches commodity names without case sensitivity", () => {
    expect(
      filterCommodities(commodities, { filter: "Semua", search: "CABAI" }).map((item) => item.id),
    ).toEqual(["cabai-merah", "cabai-rawit"]);
  });

  it("filters by favorite and category, then sorts by the selected rule", () => {
    const favorites = filterCommodities(commodities, {
      filter: "Favorit",
      search: "",
      favoriteIds: ["cabai-merah", "cabai-rawit"],
      category: "Bumbu",
      sort: "Penurunan terbesar",
    });

    expect(favorites.map((item) => item.id)).toEqual(["cabai-rawit", "cabai-merah"]);

    const cheapest = filterCommodities(commodities, {
      filter: "Semua",
      search: "",
      sort: "Termurah",
    });
    expect(cheapest[0]?.id).toBe("tepung-terigu");
  });
});

describe("dashboard search validation", () => {
  it("accepts shared dashboard parameters and falls back on invalid values", () => {
    expect(
      dashboardSearchSchema.parse({
        komoditas: "cabai-merah",
        wilayah: "Bandung",
        rentang: "30 hari",
        filter: "Naik",
        q: "cabai",
      }),
    ).toEqual({
      komoditas: "cabai-merah",
      wilayah: "Bandung",
      rentang: "30 hari",
      filter: "Naik",
      q: "cabai",
    });
    expect(
      dashboardSearchSchema.parse({
        komoditas: "tidak-ada",
        wilayah: "Mars",
      }),
    ).toEqual({
      komoditas: undefined,
      wilayah: undefined,
    });
  });
});

describe("ChangeBadge", () => {
  it("uses the matching direction, color, and icon for positive, negative, and zero values", () => {
    const { container, getByText, rerender } = render(<ChangeBadge value={1.2} />);
    expect(getByText("+1,2%")).toHaveClass("text-market-up");
    expect(container.querySelector("svg")).toHaveClass("lucide-arrow-up-right");

    rerender(<ChangeBadge value={-1.2} />);
    expect(getByText("-1,2%")).toHaveClass("text-market-down");
    expect(container.querySelector("svg")).toHaveClass("lucide-arrow-down-right");

    rerender(<ChangeBadge value={0} />);
    expect(getByText("0%")).toHaveClass("text-muted-foreground");
    expect(container.querySelector("svg")).toHaveClass("lucide-minus");
  });
});
