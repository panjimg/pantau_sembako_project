import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

import { formatChange } from "@/lib/format";

export function ChangeBadge({ value, suffix }: { value: number; suffix?: string }) {
  const isUp = value > 0;
  const isDown = value < 0;
  const Icon = isUp ? ArrowUpRight : isDown ? ArrowDownRight : Minus;
  const colorClass = isUp
    ? "bg-market-up-soft text-market-up"
    : isDown
      ? "bg-market-down-soft text-market-down"
      : "bg-muted text-muted-foreground";

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-1 text-xs font-bold tabular-nums ${colorClass}`}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {formatChange(value)}
      {suffix && <span className="font-medium opacity-80">{suffix}</span>}
    </span>
  );
}
