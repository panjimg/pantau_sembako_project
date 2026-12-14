import { describe, expect, it } from "vitest";

import { dashboardSearchSchema } from "@/lib/dashboard-search";
import { commodities } from "@/lib/market-data";
import { getCheapestAndPriciestProvinces, getCommodityPriceForRegion } from "@/lib/region-prices";
import {
  findNearestProvince,
  getProvinces,
  getRegionById,
  getRegenciesForProvince,
  isRegency,
  regions,
} from "@/lib/regions";

describe("regions dataset", () => {
  it("contains exactly 38 provinces and unique region IDs", () => {
    const provinces = getProvinces();
    expect(provinces).toHaveLength(38);

    const ids = regions.map((region) => region.id);
    expect(new Set(ids).size).toBe(regions.length);

    for (const region of regions) {
      if (isRegency(region)) {
        expect(region.provinsiId).toBeTruthy();
        expect(getRegionById(region.provinsiId ?? "")?.tipe).toBe("provinsi");
      }
    }
  });

  it("lists kabupaten/kota for every province", () => {
    for (const province of getProvinces()) {
      expect(getRegenciesForProvince(province.id).length).toBeGreaterThan(0);
    }

    expect(getRegenciesForProvince("jawa-barat").map((region) => region.nama)).toEqual(
      expect.arrayContaining(["Kabupaten Bandung", "Kota Bekasi"]),
    );
  });

  it("matches coordinates to the nearest province", () => {
    const bandungCoords = { lat: -6.9175, lng: 107.6191 };
    const nearest = findNearestProvince(bandungCoords.lat, bandungCoords.lng);
    expect(nearest?.id).toBe("jawa-barat");
  });
});

describe("regional commodity pricing", () => {
  it("produces different prices across regions for the same commodity", () => {
    const beras = commodities.find((item) => item.id === "beras-medium");
    const cabai = commodities.find((item) => item.id === "cabai-merah");
    if (!beras || !cabai) throw new Error("Expected fixture commodities");

    const nationalRice = getCommodityPriceForRegion(beras, "nasional");
    const papuaRice = getCommodityPriceForRegion(beras, "papua");
    const jatengRice = getCommodityPriceForRegion(beras, "jawa-tengah");

    expect(papuaRice).toBeGreaterThan(nationalRice);
    expect(jatengRice).toBeLessThan(nationalRice);
    expect(new Set([nationalRice, papuaRice, jatengRice]).size).toBe(3);

    const jabarChili = getCommodityPriceForRegion(cabai, "jawa-barat");
    const malukuChili = getCommodityPriceForRegion(cabai, "maluku");
    expect(jabarChili).toBeLessThan(malukuChili);

    const { cheapest, priciest } = getCheapestAndPriciestProvinces(beras, 5);
    expect(cheapest).toHaveLength(5);
    expect(priciest).toHaveLength(5);
    expect(cheapest[0]!.price).toBeLessThan(priciest[0]!.price);
  });

  it("parses valid region slugs from URL search params and rejects names with spaces", () => {
    expect(dashboardSearchSchema.parse({ wilayah: "jawa-barat" }).wilayah).toBe("jawa-barat");
    expect(dashboardSearchSchema.parse({ wilayah: "papua-pegunungan" }).wilayah).toBe(
      "papua-pegunungan",
    );
    expect(dashboardSearchSchema.parse({ wilayah: "Jawa Barat" }).wilayah).toBeUndefined();
  });
});
