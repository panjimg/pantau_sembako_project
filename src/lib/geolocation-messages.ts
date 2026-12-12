import type { GeolocationRegionResult } from "@/lib/geolocation";

export function getGeolocationMessage(result: GeolocationRegionResult): string {
  if (result.ok) return `Wilayah terdekat: ${result.region.nama}`;
  switch (result.reason) {
    case "denied":
      return "Izin lokasi ditolak. Pilih wilayah secara manual.";
    case "timeout":
      return "Pencarian lokasi terlalu lama. Coba lagi atau pilih manual.";
    case "unsupported":
      return "Peramban ini tidak mendukung deteksi lokasi.";
    default:
      return "Lokasi tidak dapat ditentukan. Pilih wilayah secara manual.";
  }
}
