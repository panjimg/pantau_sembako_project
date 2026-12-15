import { regencySeeds } from "@/lib/regencies";

export type RegionType = "nasional" | "provinsi" | "kabupaten" | "kota";

export type Region = {
  id: string;
  nama: string;
  tipe: RegionType;
  pulau: string;
  provinsiId?: string;
  /** Koordinat representatif untuk pencocokan lokasi pengguna. */
  lat?: number;
  lng?: number;
};

export const pulauGroups = [
  "Nasional",
  "Sumatera",
  "Jawa",
  "Bali & Nusa Tenggara",
  "Kalimantan",
  "Sulawesi",
  "Maluku",
  "Papua",
] as const;

const baseRegions: Region[] = [
  {
    id: "nasional",
    nama: "Rata-rata Nasional",
    tipe: "nasional",
    pulau: "Nasional",
    lat: -2.5,
    lng: 118,
  },

  // Sumatera
  { id: "aceh", nama: "Aceh", tipe: "provinsi", pulau: "Sumatera", lat: 4.7, lng: 96.7 },
  {
    id: "sumatera-utara",
    nama: "Sumatera Utara",
    tipe: "provinsi",
    pulau: "Sumatera",
    lat: 2.1,
    lng: 99.1,
  },
  {
    id: "sumatera-barat",
    nama: "Sumatera Barat",
    tipe: "provinsi",
    pulau: "Sumatera",
    lat: -0.74,
    lng: 100.8,
  },
  { id: "riau", nama: "Riau", tipe: "provinsi", pulau: "Sumatera", lat: 0.29, lng: 101.7 },
  {
    id: "kepulauan-riau",
    nama: "Kepulauan Riau",
    tipe: "provinsi",
    pulau: "Sumatera",
    lat: 0.92,
    lng: 104.45,
  },
  { id: "jambi", nama: "Jambi", tipe: "provinsi", pulau: "Sumatera", lat: -1.61, lng: 103.61 },
  {
    id: "sumatera-selatan",
    nama: "Sumatera Selatan",
    tipe: "provinsi",
    pulau: "Sumatera",
    lat: -3.32,
    lng: 104.91,
  },
  {
    id: "bangka-belitung",
    nama: "Bangka Belitung",
    tipe: "provinsi",
    pulau: "Sumatera",
    lat: -2.74,
    lng: 106.44,
  },
  { id: "bengkulu", nama: "Bengkulu", tipe: "provinsi", pulau: "Sumatera", lat: -3.8, lng: 102.27 },
  { id: "lampung", nama: "Lampung", tipe: "provinsi", pulau: "Sumatera", lat: -4.56, lng: 105.4 },

  // Jawa
  {
    id: "dki-jakarta",
    nama: "DKI Jakarta",
    tipe: "provinsi",
    pulau: "Jawa",
    lat: -6.21,
    lng: 106.85,
  },
  { id: "jawa-barat", nama: "Jawa Barat", tipe: "provinsi", pulau: "Jawa", lat: -6.9, lng: 107.6 },
  { id: "banten", nama: "Banten", tipe: "provinsi", pulau: "Jawa", lat: -6.4, lng: 106.1 },
  {
    id: "jawa-tengah",
    nama: "Jawa Tengah",
    tipe: "provinsi",
    pulau: "Jawa",
    lat: -7.15,
    lng: 110.14,
  },
  {
    id: "di-yogyakarta",
    nama: "DI Yogyakarta",
    tipe: "provinsi",
    pulau: "Jawa",
    lat: -7.8,
    lng: 110.37,
  },
  {
    id: "jawa-timur",
    nama: "Jawa Timur",
    tipe: "provinsi",
    pulau: "Jawa",
    lat: -7.54,
    lng: 112.24,
  },

  // Bali & Nusa Tenggara
  {
    id: "bali",
    nama: "Bali",
    tipe: "provinsi",
    pulau: "Bali & Nusa Tenggara",
    lat: -8.41,
    lng: 115.19,
  },
  {
    id: "nusa-tenggara-barat",
    nama: "Nusa Tenggara Barat",
    tipe: "provinsi",
    pulau: "Bali & Nusa Tenggara",
    lat: -8.65,
    lng: 117.36,
  },
  {
    id: "nusa-tenggara-timur",
    nama: "Nusa Tenggara Timur",
    tipe: "provinsi",
    pulau: "Bali & Nusa Tenggara",
    lat: -8.66,
    lng: 121.08,
  },

  // Kalimantan
  {
    id: "kalimantan-barat",
    nama: "Kalimantan Barat",
    tipe: "provinsi",
    pulau: "Kalimantan",
    lat: -0.28,
    lng: 111.48,
  },
  {
    id: "kalimantan-tengah",
    nama: "Kalimantan Tengah",
    tipe: "provinsi",
    pulau: "Kalimantan",
    lat: -1.68,
    lng: 113.38,
  },
  {
    id: "kalimantan-selatan",
    nama: "Kalimantan Selatan",
    tipe: "provinsi",
    pulau: "Kalimantan",
    lat: -3.09,
    lng: 115.28,
  },
  {
    id: "kalimantan-timur",
    nama: "Kalimantan Timur",
    tipe: "provinsi",
    pulau: "Kalimantan",
    lat: 0.54,
    lng: 116.42,
  },
  {
    id: "kalimantan-utara",
    nama: "Kalimantan Utara",
    tipe: "provinsi",
    pulau: "Kalimantan",
    lat: 3.07,
    lng: 116.59,
  },

  // Sulawesi
  {
    id: "sulawesi-utara",
    nama: "Sulawesi Utara",
    tipe: "provinsi",
    pulau: "Sulawesi",
    lat: 1.24,
    lng: 124.84,
  },
  {
    id: "gorontalo",
    nama: "Gorontalo",
    tipe: "provinsi",
    pulau: "Sulawesi",
    lat: 0.69,
    lng: 122.45,
  },
  {
    id: "sulawesi-tengah",
    nama: "Sulawesi Tengah",
    tipe: "provinsi",
    pulau: "Sulawesi",
    lat: -1.43,
    lng: 121.45,
  },
  {
    id: "sulawesi-barat",
    nama: "Sulawesi Barat",
    tipe: "provinsi",
    pulau: "Sulawesi",
    lat: -2.84,
    lng: 119.23,
  },
  {
    id: "sulawesi-selatan",
    nama: "Sulawesi Selatan",
    tipe: "provinsi",
    pulau: "Sulawesi",
    lat: -3.67,
    lng: 119.97,
  },
  {
    id: "sulawesi-tenggara",
    nama: "Sulawesi Tenggara",
    tipe: "provinsi",
    pulau: "Sulawesi",
    lat: -4.14,
    lng: 122.17,
  },

  // Maluku
  { id: "maluku", nama: "Maluku", tipe: "provinsi", pulau: "Maluku", lat: -3.24, lng: 130.14 },
  {
    id: "maluku-utara",
    nama: "Maluku Utara",
    tipe: "provinsi",
    pulau: "Maluku",
    lat: 1.57,
    lng: 127.81,
  },

  // Papua
  { id: "papua", nama: "Papua", tipe: "provinsi", pulau: "Papua", lat: -2.59, lng: 140.67 },
  {
    id: "papua-barat",
    nama: "Papua Barat",
    tipe: "provinsi",
    pulau: "Papua",
    lat: -1.33,
    lng: 133.17,
  },
  {
    id: "papua-barat-daya",
    nama: "Papua Barat Daya",
    tipe: "provinsi",
    pulau: "Papua",
    lat: -1.4,
    lng: 132.2,
  },
  {
    id: "papua-selatan",
    nama: "Papua Selatan",
    tipe: "provinsi",
    pulau: "Papua",
    lat: -7.1,
    lng: 139.5,
  },
  {
    id: "papua-tengah",
    nama: "Papua Tengah",
    tipe: "provinsi",
    pulau: "Papua",
    lat: -3.7,
    lng: 136.3,
  },
  {
    id: "papua-pegunungan",
    nama: "Papua Pegunungan",
    tipe: "provinsi",
    pulau: "Papua",
    lat: -4.1,
    lng: 138.95,
  },

  // Kota besar (mengikuti harga provinsi induk)
  {
    id: "jakarta-selatan",
    nama: "Jakarta Selatan",
    tipe: "kota",
    pulau: "Jawa",
    provinsiId: "dki-jakarta",
    lat: -6.26,
    lng: 106.81,
  },
  {
    id: "bandung",
    nama: "Bandung",
    tipe: "kota",
    pulau: "Jawa",
    provinsiId: "jawa-barat",
    lat: -6.92,
    lng: 107.61,
  },
  {
    id: "surabaya",
    nama: "Surabaya",
    tipe: "kota",
    pulau: "Jawa",
    provinsiId: "jawa-timur",
    lat: -7.25,
    lng: 112.75,
  },
  {
    id: "semarang",
    nama: "Semarang",
    tipe: "kota",
    pulau: "Jawa",
    provinsiId: "jawa-tengah",
    lat: -7.0,
    lng: 110.42,
  },
  {
    id: "medan",
    nama: "Medan",
    tipe: "kota",
    pulau: "Sumatera",
    provinsiId: "sumatera-utara",
    lat: 2.0,
    lng: 98.67,
  },
  {
    id: "makassar",
    nama: "Makassar",
    tipe: "kota",
    pulau: "Sulawesi",
    provinsiId: "sulawesi-selatan",
    lat: -5.14,
    lng: 119.43,
  },
  {
    id: "denpasar",
    nama: "Denpasar",
    tipe: "kota",
    pulau: "Bali & Nusa Tenggara",
    provinsiId: "bali",
    lat: -8.65,
    lng: 115.22,
  },
  {
    id: "balikpapan",
    nama: "Balikpapan",
    tipe: "kota",
    pulau: "Kalimantan",
    provinsiId: "kalimantan-timur",
    lat: -1.24,
    lng: 116.85,
  },
  {
    id: "palembang",
    nama: "Palembang",
    tipe: "kota",
    pulau: "Sumatera",
    provinsiId: "sumatera-selatan",
    lat: -2.99,
    lng: 104.76,
  },
  {
    id: "jayapura",
    nama: "Jayapura",
    tipe: "kota",
    pulau: "Papua",
    provinsiId: "papua",
    lat: -2.53,
    lng: 140.72,
  },
];

const provincePulauById = new Map(
  baseRegions
    .filter((region) => region.tipe === "provinsi")
    .map((region) => [region.id, region.pulau] as const),
);

const regencyRegions: Region[] = regencySeeds.map((seed) => ({
  ...seed,
  pulau: provincePulauById.get(seed.provinsiId) ?? "Nasional",
}));

export const regions: Region[] = [...baseRegions, ...regencyRegions];

const regionById = new Map(regions.map((region) => [region.id, region]));

export function getRegionById(id: string): Region | undefined {
  return regionById.get(id);
}

export function getRegionByName(nama: string): Region | undefined {
  return regions.find((region) => region.nama === nama);
}

/** Menerima id/slug maupun nama lama agar tautan dan data lama tetap valid. */
export function resolveRegionId(value: string | undefined): string {
  if (!value) return "nasional";
  return getRegionById(value)?.id ?? getRegionByName(value)?.id ?? "nasional";
}

export function getRegionOrDefault(id: string | undefined): Region {
  return (id ? regionById.get(id) : undefined) ?? regions[0]!;
}

export function getProvinces(): Region[] {
  return regions.filter((region) => region.tipe === "provinsi");
}

export function isRegency(region: Region): boolean {
  return region.tipe === "kota" || region.tipe === "kabupaten";
}

const regenciesByProvince = new Map<string, Region[]>();
for (const region of regions) {
  if (!isRegency(region) || !region.provinsiId) continue;
  const list = regenciesByProvince.get(region.provinsiId) ?? [];
  list.push(region);
  regenciesByProvince.set(region.provinsiId, list);
}

/** Kabupaten/kota milik satu provinsi sesuai urutan data sumber. */
export function getRegenciesForProvince(provinceId: string): Region[] {
  return regenciesByProvince.get(provinceId) ?? [];
}

export function getProvinceParent(region: Region): Region {
  if (!isRegency(region) || !region.provinsiId) return region;
  return regionById.get(region.provinsiId) ?? region;
}

export function getRegionName(id: string): string {
  return getRegionById(id)?.nama ?? "Rata-rata Nasional";
}

const earthRadiusKm = 6371;

function toRadians(value: number) {
  return (value * Math.PI) / 180;
}

export function haversineDistanceKm(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number },
): number {
  const deltaLat = toRadians(to.lat - from.lat);
  const deltaLng = toRadians(to.lng - from.lng);
  const fromLat = toRadians(from.lat);
  const toLat = toRadians(to.lat);
  const haversine =
    Math.sin(deltaLat / 2) ** 2 + Math.cos(fromLat) * Math.cos(toLat) * Math.sin(deltaLng / 2) ** 2;
  return 2 * earthRadiusKm * Math.asin(Math.min(1, Math.sqrt(haversine)));
}

export function findNearestProvince(lat: number, lng: number): Region | null {
  let nearest: Region | null = null;
  let nearestDistance = Number.POSITIVE_INFINITY;

  for (const province of getProvinces()) {
    if (province.lat === undefined || province.lng === undefined) continue;
    const distance = haversineDistanceKm({ lat, lng }, { lat: province.lat, lng: province.lng });
    if (distance < nearestDistance) {
      nearest = province;
      nearestDistance = distance;
    }
  }

  return nearest;
}
