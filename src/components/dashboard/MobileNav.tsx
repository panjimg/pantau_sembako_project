import { Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeSelector } from "@/components/dashboard/ThemeSelector";

export function MobileNav() {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-8 lg:hidden"
          aria-label="Buka menu navigasi"
        >
          <Menu aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[min(20rem,85vw)]">
        <SheetHeader className="text-left">
          <SheetTitle className="font-display">Navigasi PantauSembako</SheetTitle>
          <SheetDescription>Pilih bagian yang ingin Anda lihat.</SheetDescription>
        </SheetHeader>
        <nav className="mt-6 flex flex-col gap-1" aria-label="Navigasi mobile">
          <SheetClose asChild>
            <a
              className="rounded-md px-3 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
              href="#harga"
            >
              Harga hari ini
            </a>
          </SheetClose>
          <SheetClose asChild>
            <a
              className="rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              href="#tren"
            >
              Tren harga
            </a>
          </SheetClose>
          <SheetClose asChild>
            <a
              className="rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              href="#kalkulator"
            >
              Hitung belanja bulanan
            </a>
          </SheetClose>
        </nav>
        <div className="mt-8">
          <ThemeSelector className="w-full" />
        </div>
      </SheetContent>
    </Sheet>
  );
}
