import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";

import { OnlineShopDialog } from "@/components/dashboard/OnlineShopDialog";
import { RegionCombobox } from "@/components/dashboard/RegionCombobox";
import { ThemeProvider } from "@/components/dashboard/ThemeProvider";
import { ThemeToggle } from "@/components/dashboard/ThemeToggle";
import { commodities } from "@/lib/market-data";

describe("online shop dialog", () => {
  it("shows Shopee and Tokopedia links that open the store search", () => {
    const commodity = commodities[0];
    if (!commodity) throw new Error("Expected fixture commodity to exist");

    render(<OnlineShopDialog commodity={commodity} />);
    fireEvent.click(screen.getByRole("button", { name: /cek harga online/i }));

    const shopee = screen.getByRole("link", { name: /shopee/i });
    expect(shopee).toHaveAttribute("href", "https://shopee.co.id/search?keyword=Beras%20premium");
    expect(shopee).toHaveAttribute("target", "_blank");

    const tokopedia = screen.getByRole("link", { name: /tokopedia/i });
    expect(tokopedia).toHaveAttribute("href", "https://www.tokopedia.com/search?q=Beras%20premium");
    expect(tokopedia).toHaveAttribute("target", "_blank");
  });
});

describe("region combobox", () => {
  it("opens a province and lists its kabupaten/kota", async () => {
    render(<RegionCombobox value="nasional" onValueChange={vi.fn()} ariaLabel="Pilih wilayah" />);

    fireEvent.click(screen.getByRole("combobox", { name: "Pilih wilayah" }));

    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByText("Jawa Barat")).toBeInTheDocument();

    fireEvent.click(
      within(dialog).getByRole("button", { name: "Lihat kabupaten/kota di Jawa Barat" }),
    );

    await waitFor(() => {
      expect(within(dialog).getByText("Kabupaten Bandung")).toBeInTheDocument();
    });
    expect(within(dialog).getByText("Kota Bekasi")).toBeInTheDocument();
    expect(within(dialog).getByText("Seluruh Jawa Barat")).toBeInTheDocument();
  });
});

describe("theme toggle", () => {
  it("switches between light and dark without any label text", async () => {
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    const button = screen.getByRole("button", { name: "Aktifkan mode gelap" });
    expect(button.textContent).toBe("");

    fireEvent.click(button);

    await waitFor(() => {
      expect(document.documentElement.classList.contains("dark")).toBe(true);
    });
    expect(screen.getByRole("button", { name: "Aktifkan mode terang" })).toBeInTheDocument();
  });
});
