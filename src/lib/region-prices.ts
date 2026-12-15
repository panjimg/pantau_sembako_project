import type { Commodity } from "@/lib/market-data";
import {
  getProvinceParent,
  getProvinces,
  getRegionOrDefault,
  isRegency,
  type Region,
} from "@/lib/regions";

const factorCache = new Map<string, number>();
const priceCache = new Map<string, number>();

/** Harga ilustratif eceran (rupiah per kg/liter), bukan data resmi atau live. */
export const cityDummyPrices: Record<string, Partial<Record<string, number>>> = {
  "jakarta-selatan": { "beras-premium": 16000, "beras-medium": 14000, "minyak-curah": 18000, "minyak-kemasan": 20000, "gula-pasir": 18500, "telur-ayam": 30000, "daging-ayam": 39000, "daging-sapi": 145000, "cabai-merah": 48000, "cabai-rawit": 52000, "bawang-merah": 42000, "bawang-putih": 40000, kedelai: 15000, "tepung-terigu": 13000 },
  bandung: { "beras-premium": 15500, "beras-medium": 13400, "minyak-curah": 17500, "minyak-kemasan": 19500, "gula-pasir": 18000, "telur-ayam": 29000, "daging-ayam": 37000, "daging-sapi": 140000, "cabai-merah": 40000, "cabai-rawit": 45000, "bawang-merah": 38000, "bawang-putih": 37000, kedelai: 14800, "tepung-terigu": 12700 },
  surabaya: { "beras-premium": 15400, "beras-medium": 13300, "minyak-curah": 17400, "minyak-kemasan": 19400, "gula-pasir": 17900, "telur-ayam": 28500, "daging-ayam": 36500, "daging-sapi": 138000, "cabai-merah": 42000, "cabai-rawit": 47000, "bawang-merah": 36000, "bawang-putih": 36500, kedelai: 14600, "tepung-terigu": 12600 },
  semarang: { "beras-premium": 15000, "beras-medium": 12900, "minyak-curah": 17200, "minyak-kemasan": 19200, "gula-pasir": 17700, "telur-ayam": 28000, "daging-ayam": 35500, "daging-sapi": 136000, "cabai-merah": 39000, "cabai-rawit": 43000, "bawang-merah": 34000, "bawang-putih": 36000, kedelai: 14500, "tepung-terigu": 12400 },
  medan: { "beras-premium": 15800, "beras-medium": 13700, "minyak-curah": 17600, "minyak-kemasan": 19700, "gula-pasir": 18300, "telur-ayam": 29500, "daging-ayam": 38000, "daging-sapi": 142000, "cabai-merah": 44000, "cabai-rawit": 48000, "bawang-merah": 39000, "bawang-putih": 38000, kedelai: 14900, "tepung-terigu": 12900 },
  makassar: { "beras-premium": 16000, "beras-medium": 13800, "minyak-curah": 18000, "minyak-kemasan": 20000, "gula-pasir": 18500, "telur-ayam": 30000, "daging-ayam": 39000, "daging-sapi": 145000, "cabai-merah": 45000, "cabai-rawit": 50000, "bawang-merah": 38000, "bawang-putih": 39000, kedelai: 15200, "tepung-terigu": 13200 },
  denpasar: { "beras-premium": 16200, "beras-medium": 14000, "minyak-curah": 18200, "minyak-kemasan": 20200, "gula-pasir": 18700, "telur-ayam": 30500, "daging-ayam": 39500, "daging-sapi": 148000, "cabai-merah": 46000, "cabai-rawit": 51000, "bawang-merah": 40000, "bawang-putih": 40500, kedelai: 15300, "tepung-terigu": 13300 },
  balikpapan: { "beras-premium": 16500, "beras-medium": 14300, "minyak-curah": 18500, "minyak-kemasan": 20500, "gula-pasir": 19000, "telur-ayam": 31500, "daging-ayam": 41000, "daging-sapi": 150000, "cabai-merah": 49000, "cabai-rawit": 54000, "bawang-merah": 43000, "bawang-putih": 42000, kedelai: 15700, "tepung-terigu": 13600 },
  palembang: { "beras-premium": 15600, "beras-medium": 13500, "minyak-curah": 17400, "minyak-kemasan": 19500, "gula-pasir": 18100, "telur-ayam": 29000, "daging-ayam": 37000, "daging-sapi": 140000, "cabai-merah": 42000, "cabai-rawit": 46000, "bawang-merah": 37000, "bawang-putih": 37500, kedelai: 14800, "tepung-terigu": 12800 },
  jayapura: { "beras-premium": 20000, "beras-medium": 18000, "minyak-curah": 22000, "minyak-kemasan": 24500, "gula-pasir": 22000, "telur-ayam": 38000, "daging-ayam": 48000, "daging-sapi": 175000, "cabai-merah": 65000, "cabai-rawit": 70000, "bawang-merah": 55000, "bawang-putih": 52000, kedelai: 18000, "tepung-terigu": 15500 },
  "kota-bekasi": { "beras-premium": 15800, "beras-medium": 13700, "minyak-curah": 17800, "minyak-kemasan": 19800, "gula-pasir": 18300, "telur-ayam": 29500, "daging-ayam": 38000, "daging-sapi": 142000, "cabai-merah": 44000, "cabai-rawit": 48000, "bawang-merah": 40000, "bawang-putih": 39000, kedelai: 15000, "tepung-terigu": 12900 },
};

const islandBaseFactors: Record<string, number> = {
  Nasional: 1,
  Sumatera: 1.01,
  Jawa: 0.99,
  "Bali & Nusa Tenggara": 1.05,
  Kalimantan: 1.08,
  Sulawesi: 1.07,
  Maluku: 1.2,
  Papua: 1.25,
};

const provinceBaseFactors: Record<string, number> = {
  "dki-jakarta": 1.04,
  "jawa-barat": 0.98,
  banten: 0.99,
  "jawa-tengah": 0.95,
  "di-yogyakarta": 0.98,
  "jawa-timur": 0.97,
  bali: 1.03,
  "nusa-tenggara-barat": 1.05,
  "nusa-tenggara-timur": 1.17,
  maluku: 1.2,
  "maluku-utara": 1.22,
  papua: 1.27,
  "papua-barat": 1.25,
  "papua-barat-daya": 1.26,
  "papua-selatan": 1.29,
  "papua-tengah": 1.28,
  "papua-pegunungan": 1.3,
};

const easternLogisticsProvinces = new Set([
  "nusa-tenggara-timur",
  "maluku",
  "maluku-utara",
  "papua",
  "papua-barat",
  "papua-barat-daya",
  "papua-selatan",
  "papua-tengah",
  "papua-pegunungan",
]);

const riceCommodityIds = new Set(["beras-premium", "beras-medium"]);
const oilCommodityIds = new Set(["minyak-curah", "minyak-kemasan"]);
const meatCommodityIds = new Set(["daging-ayam", "daging-sapi"]);
const chiliCommodityIds = new Set(["cabai-merah", "cabai-rawit"]);

/** Daerah sentra produksi membuat komoditas tertentu lebih murah. */
const productionCenterDiscounts: Record<string, number> = {
  "beras-premium:jawa-barat": 0.95,
  "beras-premium:jawa-tengah": 0.94,
  "beras-premium:jawa-timur": 0.95,
  "beras-premium:sulawesi-selatan": 0.97,
  "beras-medium:jawa-barat": 0.93,
  "beras-medium:jawa-tengah": 0.92,
  "beras-medium:jawa-timur": 0.94,
  "beras-medium:sulawesi-selatan": 0.96,
  "cabai-merah:jawa-barat": 0.85,
  "cabai-merah:jawa-tengah": 0.87,
  "cabai-merah:jawa-timur": 0.94,
  "cabai-merah:sumatera-utara": 0.92,
  "cabai-rawit:jawa-barat": 0.86,
  "cabai-rawit:jawa-tengah": 0.88,
  "cabai-rawit:jawa-timur": 0.95,
  "cabai-rawit:sumatera-utara": 0.93,
  "bawang-merah:jawa-tengah": 0.84,
  "bawang-merah:nusa-tenggara-barat": 0.87,
  "bawang-merah:jawa-timur": 0.93,
  "bawang-merah:jawa-barat": 0.95,
  "bawang-putih:jawa-tengah": 0.94,
  "bawang-putih:jawa-timur": 0.95,
  "bawang-putih:nusa-tenggara-barat": 0.93,
  "telur-ayam:jawa-barat": 0.95,
  "telur-ayam:jawa-tengah": 0.92,
  "telur-ayam:jawa-timur": 0.92,
  "daging-ayam:jawa-barat": 0.94,
  "daging-ayam:jawa-tengah": 0.92,
  "daging-ayam:jawa-timur": 0.91,
};

function hashSeed(input: string): number {
  let hash = 2166136261;
  for (let index = 0; index < input.length; index += 1) {
    hash ^= input.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** PRNG deterministik agar variasi harga stabil antar-render dan antar-sesi. */
function createSeededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function getLogisticsMultiplier(provinceId: string, commodityId: string): number {
  if (!easternLogisticsProvinces.has(provinceId)) return 1;
  const isPapua = provinceId.startsWith("papua");
  if (riceCommodityIds.has(commodityId)) return isPapua ? 1.13 : 1.09;
  if (oilCommodityIds.has(commodityId)) return isPapua ? 1.11 : 1.08;
  if (meatCommodityIds.has(commodityId)) return isPapua ? 1.14 : 1.1;
  return isPapua ? 1.06 : 1.04;
}

function getProductionMultiplier(provinceId: string, commodityId: string): number {
  const discount = productionCenterDiscounts[`${commodityId}:${provinceId}`];
  if (discount !== undefined) return discount;
  if (chiliCommodityIds.has(commodityId) && provinceId === "jawa-tengah") return 0.9;
  return 1;
}

function computeProvinceFactor(region: Region, commodityId: string): number {
  const base = provinceBaseFactors[region.id] ?? islandBaseFactors[region.pulau] ?? 1;
  const random = createSeededRandom(hashSeed(`${region.id}:${commodityId}`));
  const variation = 1 + (random() - 0.5) * 0.05;
  return (
    base *
    getLogisticsMultiplier(region.id, commodityId) *
    getProductionMultiplier(region.id, commodityId) *
    variation
  );
}

/**
 * Faktor harga per wilayah × komoditas, dihitung dan di-memoize hanya saat diminta.
 * Tidak ada generasi kombinasi penuh di awal.
 */
export function getRegionCommodityFactor(regionId: string, commodityId: string): number {
  const cacheKey = `${regionId}:${commodityId}`;
  const cached = factorCache.get(cacheKey);
  if (cached !== undefined) return cached;

  const region = getRegionOrDefault(regionId);
  let factor: number;

  if (region.tipe === "nasional") {
    factor = 1;
  } else if (isRegency(region)) {
    const parent = getProvinceParent(region);
    const parentFactor = getRegionCommodityFactor(parent.id, commodityId);
    const random = createSeededRandom(hashSeed(`kota:${region.id}:${commodityId}`));
    // Kota mengikuti provinsi dengan selisih kecil (±1,5%).
    factor = parentFactor * (1 + (random() - 0.5) * 0.03);
  } else {
    factor = computeProvinceFactor(region, commodityId);
  }

  factorCache.set(cacheKey, factor);
  return factor;
}

export function getCommodityPriceForRegion(commodity: Commodity, regionId: string): number {
  const cacheKey = `${regionId}:${commodity.id}`;
  const cached = priceCache.get(cacheKey);
  if (cached !== undefined) return cached;

  const cityPrice = cityDummyPrices[regionId]?.[commodity.id];
  if (cityPrice !== undefined) {
    priceCache.set(cacheKey, cityPrice);
    return cityPrice;
  }

  const price =
    Math.round((commodity.price * getRegionCommodityFactor(regionId, commodity.id)) / 100) * 100;
  priceCache.set(cacheKey, price);
  return price;
}

export type RegionPriceRank = {
  region: Region;
  price: number;
  differenceFromNational: number;
};

export function getRegionPriceRanking(
  commodity: Commodity,
  regionIds: string[],
): RegionPriceRank[] {
  const nationalPrice = getCommodityPriceForRegion(commodity, "nasional");
  return regionIds
    .map((regionId) => {
      const price = getCommodityPriceForRegion(commodity, regionId);
      return {
        region: getRegionOrDefault(regionId),
        price,
        differenceFromNational:
          nationalPrice > 0 ? ((price - nationalPrice) / nationalPrice) * 100 : 0,
      };
    })
    .sort((left, right) => left.price - right.price);
}

export function getProvincePriceRankings(commodity: Commodity): RegionPriceRank[] {
  return getRegionPriceRanking(
    commodity,
    getProvinces().map((province) => province.id),
  );
}

export function getCheapestAndPriciestProvinces(commodity: Commodity, count = 5) {
  const ranked = getProvincePriceRankings(commodity);
  return {
    cheapest: ranked.slice(0, count),
    priciest: ranked.slice(-count).reverse(),
  };
}
