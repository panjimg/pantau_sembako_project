import { useCallback, useEffect, useState } from "react";

import { getRegionById } from "@/lib/regions";

const storageKey = "pantausembako:recent-regions";
const maxRecentRegions = 6;

function readRecentRegions(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const parsed = JSON.parse(window.localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (value): value is string => typeof value === "string" && Boolean(getRegionById(value)),
    );
  } catch {
    return [];
  }
}

export function useRecentRegions() {
  const [recentIds, setRecentIds] = useState<string[]>(readRecentRegions);

  useEffect(() => {
    setRecentIds(readRecentRegions());
  }, []);

  const addRecentRegion = useCallback((regionId: string) => {
    setRecentIds((current) => {
      const next = [regionId, ...current.filter((id) => id !== regionId)].slice(
        0,
        maxRecentRegions,
      );
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Penyimpanan dapat diblokir; riwayat tetap berlaku selama sesi ini.
      }
      return next;
    });
  }, []);

  return { recentIds, addRecentRegion };
}
