import { findNearestProvince, type Region } from "@/lib/regions";

export type GeolocationRegionResult =
  | { ok: true; region: Region }
  | { ok: false; reason: "unsupported" | "denied" | "unavailable" | "timeout" };

export function requestNearestProvince(
  geolocation: Geolocation | undefined = typeof navigator === "undefined"
    ? undefined
    : navigator.geolocation,
): Promise<GeolocationRegionResult> {
  if (!geolocation) return Promise.resolve({ ok: false, reason: "unsupported" });

  return new Promise((resolve) => {
    geolocation.getCurrentPosition(
      (position) => {
        const region = findNearestProvince(position.coords.latitude, position.coords.longitude);
        resolve(region ? { ok: true, region } : { ok: false, reason: "unavailable" });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) resolve({ ok: false, reason: "denied" });
        else if (error.code === error.TIMEOUT) resolve({ ok: false, reason: "timeout" });
        else resolve({ ok: false, reason: "unavailable" });
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  });
}
