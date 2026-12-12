import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useFavorites } from "@/hooks/use-favorites";

describe("useFavorites", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("loads and updates persisted favorites", () => {
    window.localStorage.setItem("pantausembako:favorites", JSON.stringify(["beras-premium"]));
    const { result } = renderHook(() => useFavorites());

    expect(result.current.favoriteIds).toEqual(["beras-premium"]);
    act(() => result.current.toggleFavorite("cabai-merah"));
    expect(result.current.favoriteIds).toEqual(["beras-premium", "cabai-merah"]);
    expect(window.localStorage.getItem("pantausembako:favorites")).toBe(
      JSON.stringify(["beras-premium", "cabai-merah"]),
    );
  });

  it("keeps favorite changes in memory when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage blocked");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("storage blocked");
    });
    const { result } = renderHook(() => useFavorites());

    expect(() => act(() => result.current.toggleFavorite("cabai-merah"))).not.toThrow();
    expect(result.current.favoriteIds).toEqual(["cabai-merah"]);
  });
});
