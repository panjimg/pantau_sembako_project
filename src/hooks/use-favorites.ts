import { useCallback, useEffect, useState } from "react";

const storageKey = "pantausembako:favorites";

export function useFavorites() {
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) return;

      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        setFavoriteIds(parsed.filter((value): value is string => typeof value === "string"));
      }
    } catch {
      // Keep favorites in component state when storage is unavailable or invalid.
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(favoriteIds));
    } catch {
      // The in-memory favorites remain usable when storage is unavailable.
    }
  }, [favoriteIds, isLoaded]);

  const toggleFavorite = useCallback((commodityId: string) => {
    setFavoriteIds((current) => {
      return current.includes(commodityId)
        ? current.filter((id) => id !== commodityId)
        : [...current, commodityId];
    });
  }, []);

  return { favoriteIds, toggleFavorite };
}
