import { ChevronDown } from "lucide-react";

export function DashboardFooter() {
  return (
    <footer className="mt-8 flex flex-col gap-2 border-t border-border pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <p>Informasi harga yang mudah dibaca untuk keputusan belanja sehari-hari.</p>
      <a
        className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
        href="#atas"
      >
        Kembali ke atas <ChevronDown className="size-3 -rotate-180" aria-hidden="true" />
      </a>
    </footer>
  );
}
