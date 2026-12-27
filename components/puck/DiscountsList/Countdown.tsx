"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils/helpers";

interface CountdownProps {
  from: string;
  to: string;
  /** "sm" for cards, "lg" for banners */
  size?: "sm" | "lg";
  className?: string;
}

const SIZES = {
  sm: {
    placeholder: "h-14.5",
    box: "min-w-13 rounded-lg px-2 py-1.5",
    value: "text-lg",
    unit: "text-[10px]",
    gap: "gap-2",
  },
  lg: {
    placeholder: "h-22",
    box: "min-w-16 rounded-xl px-3 py-2.5 md:min-w-20",
    value: "text-2xl md:text-4xl",
    unit: "text-[11px]",
    gap: "gap-2 md:gap-3",
  },
};

/**
 * Live countdown on a dark background: "Starts in" before `from`, "Ends in"
 * until `to`, then "Offer ended". `now` starts as null so the server HTML and
 * the first client render match (no hydration mismatch).
 */
export function Countdown({ from, to, size = "sm", className }: CountdownProps) {
  const [now, setNow] = useState<number | null>(null);
  const s = SIZES[size];

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  if (now === null) return <div className={cn("relative", s.placeholder, className)} aria-hidden />;

  const start = new Date(from).getTime();
  const end = new Date(to).getTime();
  const upcoming = now < start;
  const diff = Math.max(0, (upcoming ? start : end) - now);

  if (!upcoming && diff === 0) {
    return (
      <p
        className={cn(
          "relative inline-block rounded-lg bg-white/15 px-3 py-1.5 text-sm font-semibold",
          className
        )}
      >
        Offer ended
      </p>
    );
  }

  const parts = [
    { label: "Days", value: Math.floor(diff / 86_400_000) },
    { label: "Hrs", value: Math.floor((diff / 3_600_000) % 24) },
    { label: "Min", value: Math.floor((diff / 60_000) % 60) },
    { label: "Sec", value: Math.floor((diff / 1000) % 60) },
  ];

  return (
    <div className={cn("relative", className)}>
      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-white/70">
        {upcoming ? "Starts in" : "Ends in"}
      </p>
      <div className={cn("flex", s.gap)} role="timer" aria-live="off">
        {parts.map((p) => (
          <div
            key={p.label}
            className={cn("bg-white/15 text-center text-white backdrop-blur-sm", s.box)}
          >
            <span className={cn("block font-black tabular-nums leading-none", s.value)}>
              {String(p.value).padStart(2, "0")}
            </span>
            <span className={cn("mt-1 block uppercase tracking-wide text-white/70", s.unit)}>
              {p.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default Countdown;
