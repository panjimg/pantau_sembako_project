import { useCallback, useEffect, useState } from "react";

import { commodities } from "@/lib/market-data";
import type { ShoppingListItem } from "@/lib/shopping-calculator";

const storageKey = "pantausembako:shopping-list";
const commodityIds = new Set(commodities.map((commodity) => commodity.id));

function isShoppingListItem(value: unknown): value is ShoppingListItem {
  if (typeof value !== "object" || value === null) return false;
  const item = value as Record<string, unknown>;

  return (
    typeof item["commodityId"] === "string" &&
    commodityIds.has(item["commodityId"]) &&
    typeof item["quantity"] === "number" &&
    Number.isFinite(item["quantity"]) &&
    item["quantity"] > 0
  );
}

export function useShoppingList() {
  const [items, setItems] = useState<ShoppingListItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(storageKey);
      if (!saved) return;

      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) setItems(parsed.filter(isShoppingListItem));
    } catch {
      // The calculator remains usable in memory if storage is unavailable or invalid.
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!isLoaded) return;

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(items));
    } catch {
      // The current shopping list remains usable in memory if storage is unavailable.
    }
  }, [isLoaded, items]);

  const addItem = useCallback((commodityId: string, quantity: number) => {
    if (!commodityIds.has(commodityId) || !Number.isFinite(quantity) || quantity <= 0) return;

    setItems((current) => {
      const existing = current.find((item) => item.commodityId === commodityId);
      if (!existing) return [...current, { commodityId, quantity }];

      return current.map((item) =>
        item.commodityId === commodityId ? { ...item, quantity: item.quantity + quantity } : item,
      );
    });
  }, []);

  const updateQuantity = useCallback((commodityId: string, quantity: number) => {
    if (!Number.isFinite(quantity) || quantity <= 0) return;

    setItems((current) =>
      current.map((item) => (item.commodityId === commodityId ? { ...item, quantity } : item)),
    );
  }, []);

  const removeItem = useCallback((commodityId: string) => {
    setItems((current) => current.filter((item) => item.commodityId !== commodityId));
  }, []);

  return { items, isLoaded, addItem, updateQuantity, removeItem };
}
