import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useShoppingList } from "@/hooks/use-shopping-list";

describe("useShoppingList", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads saved items, merges duplicate additions, updates quantities, and persists removals", () => {
    window.localStorage.setItem(
      "pantausembako:shopping-list",
      JSON.stringify([
        { commodityId: "beras-medium", quantity: 2 },
        { commodityId: "unknown", quantity: 1 },
      ]),
    );
    const { result } = renderHook(() => useShoppingList());

    expect(result.current.items).toEqual([{ commodityId: "beras-medium", quantity: 2 }]);
    act(() => result.current.addItem("beras-medium", 0.5));
    expect(result.current.items[0]?.quantity).toBe(2.5);

    act(() => result.current.updateQuantity("beras-medium", 3));
    expect(result.current.items[0]?.quantity).toBe(3);
    act(() => result.current.removeItem("beras-medium"));
    expect(result.current.items).toEqual([]);
    expect(window.localStorage.getItem("pantausembako:shopping-list")).toBe("[]");
  });

  it("keeps the list usable in memory when local storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("storage blocked");
    });
    const { result } = renderHook(() => useShoppingList());

    expect(() => act(() => result.current.addItem("cabai-merah", 1))).not.toThrow();
    expect(result.current.items).toEqual([{ commodityId: "cabai-merah", quantity: 1 }]);
  });
});
