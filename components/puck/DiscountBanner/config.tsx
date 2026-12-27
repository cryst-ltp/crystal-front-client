"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { ComponentConfig } from "@measured/puck";
import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { CalendarDays, ChevronLeft, ChevronRight, MapPin, Tag } from "lucide-react";

import { useGetDiscountsQuery } from "@/lib/redux/api/discountApi";
import { cn } from "@/lib/utils/helpers";
import { MediaPickerField } from "../shared/MediapickerField";
import { colorField } from "../editor/fields";
import { Countdown } from "../DiscountsList/Countdown";
import {
  Discount,
  formatDiscountDate,
  getDiscountLabel,
  isDiscountLive,
} from "../DiscountsList/utils";

// The discounts API may return a raw array, `{ data: [...] }`,
// `{ data: { discounts: [...] } }` or a single discount. Normalize defensively.
function normalizeDiscounts(raw: unknown): Discount[] {
  if (Array.isArray(raw)) return raw as Discount[];
  if (raw && typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (Array.isArray(obj.data)) return obj.data as Discount[];
    if (obj.data && typeof obj.data === "object") {
      const nested = obj.data as Record<string, unknown>;
      if (Array.isArray(nested.discounts)) return nested.discounts as Discount[];
      if ("id" in nested && "from" in nested && "to" in nested) {
        return [nested as unknown as Discount];
      }
    }
    if (Array.isArray(obj.discounts)) return obj.discounts as Discount[];
    if ("id" in obj && "from" in obj && "to" in obj) return [obj as unknown as Discount];
  }
  return [];
}

function getDiscountLink(discount: Discount) {
  return `/${discount.slug || discount.id}`;
}

export interface DiscountBannerProps {
  ctaText: string;
  backgroundColor: string;
  backgroundImage: string;
  overlayOpacity: number;
  autoPlay: boolean;
  autoPlayInterval: number;
  showOnlyActive: boolean;
  showCountdown: boolean;
}

const yesNo = [
  { label: "Yes", value: true },
  { label: "No", value: false },
];

export const DiscountBannerConfig: ComponentConfig<DiscountBannerProps> = {
  fields: {
    ctaText: { type: "text", label: "Button text" },
    backgroundColor: colorField("Background colour"),
    backgroundImage: {
      type: "custom",
      render: ({ value, onChange }) => (
        <MediaPickerField value={value ?? ""} onChange={onChange} label="Background Image" />
      ),
    },
    overlayOpacity: { type: "number", label: "Image overlay darkness (0–100)", min: 0, max: 100 },
    showCountdown: { type: "radio", label: "Show countdown", options: yesNo },
    autoPlay: { type: "radio", label: "Auto play", options: yesNo },
    autoPlayInterval: { type: "number", label: "Auto play interval (ms)" },
    showOnlyActive: { type: "radio", label: "Only show running offers", options: yesNo },
  },
  defaultProps: {
    ctaText: "Claim Offer",
    backgroundColor: "#dc2626",
    backgroundImage: "",
    overlayOpacity: 50,
    autoPlay: true,
    autoPlayInterval: 5000,
    showOnlyActive: true,
    showCountdown: true,
  },
  render: (props) => <DiscountBannerComponent {...props} />,
};

/**
 * Banners saved before the colour picker store a Tailwind class ("bg-red-600");
 * new ones store a CSS colour ("#dc2626", "rgba(...)"). Support both.
 */
function backgroundProps(color: string, hasImage: boolean) {
  if (hasImage) return { className: undefined, style: undefined };
  const value = color?.trim() || "#dc2626";
  return value.startsWith("bg-")
    ? { className: value, style: undefined }
    : { className: undefined, style: { backgroundColor: value } };
}

const variants = {
  enter: (dir: number) => ({ x: dir > 0 ? 60 : -60, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir: number) => ({ x: dir > 0 ? -60 : 60, opacity: 0 }),
};

function DiscountBannerComponent({
  ctaText,
  backgroundColor = "#dc2626",
  backgroundImage = "",
  overlayOpacity = 50,
  autoPlay = true,
  autoPlayInterval = 5000,
  showOnlyActive = true,
  showCountdown = true,
}: DiscountBannerProps) {
  const { data, isLoading, isError } = useGetDiscountsQuery({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const discounts = isError
    ? []
    : normalizeDiscounts(data).filter((d) => (showOnlyActive ? isDiscountLive(d) : true));
  const total = discounts.length;
  const index = activeIndex < total ? activeIndex : 0;

  const goTo = useCallback(
    (i: number, dir: number) => {
      if (total === 0) return;
      setDirection(dir);
      setActiveIndex(((i % total) + total) % total);
    },
    [total]
  );

  const next = useCallback(() => goTo(index + 1, 1), [index, goTo]);
  const prev = useCallback(() => goTo(index - 1, -1), [index, goTo]);

  useEffect(() => {
    if (!autoPlay || paused || total <= 1) return;
    timerRef.current = setInterval(next, Math.max(2000, autoPlayInterval));
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [autoPlay, autoPlayInterval, next, total, paused]);

  if (isLoading) {
    return (
      <section className="mx-auto max-w-7xl px-4">
        <div className="h-64 animate-pulse rounded-3xl bg-gray-200" />
      </section>
    );
  }

  if (total === 0) return null;

  const discount = discounts[index];
  const sites = discount.sites ?? [];
  const siteNames = sites.map((s) => s.navigation_title || s.name);
  const bg = backgroundProps(backgroundColor, !!backgroundImage);
  // Badge + button text follow the chosen colour (red for legacy classes / images)
  const accent = bg.style?.backgroundColor ?? "#dc2626";

  return (
    <section className="mx-auto max-w-7xl px-4">
      <div
        className={cn(
          "relative overflow-hidden rounded-3xl text-white shadow-2xl shadow-black/10",
          bg.className
        )}
        style={bg.style}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Background */}
        {backgroundImage ? (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat"
              style={{ backgroundImage: `url(${backgroundImage})` }}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-black"
              style={{ opacity: Math.min(100, Math.max(0, overlayOpacity)) / 100 }}
            />
          </>
        ) : (
          <>
            <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-black/30 via-transparent to-black/20" />
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full border-40 border-white/5" />
            <div className="pointer-events-none absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-white/5" />
          </>
        )}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-1.5 bg-white/40" />

        <div className="relative px-6 py-10 md:px-12 md:py-12">
          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={discount.id}
              custom={direction}
              variants={variants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.35, ease: "easeInOut" }}
              className="grid items-center gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-12"
            >
              {/* Left: offer info */}
              <div className="text-center lg:text-left">
                <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-1.5 text-sm font-black uppercase tracking-wide shadow-lg"
                    style={{ color: accent }}
                  >
                    <Tag className="h-4 w-4" />
                    {getDiscountLabel(discount)}
                  </span>
                  <span className="rounded-full border border-white/30 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-white/90">
                    Limited time offer
                  </span>
                </div>

                <h2 className="mt-5 text-3xl font-black capitalize leading-tight sm:text-4xl md:text-5xl">
                  {discount.name}
                </h2>

                {siteNames.length > 0 && (
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2 lg:justify-start">
                    <MapPin className="h-4 w-4 text-white/70" />
                    {siteNames.slice(0, 4).map((n) => (
                      <span
                        key={n}
                        className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-sm"
                      >
                        {n}
                      </span>
                    ))}
                    {siteNames.length > 4 && (
                      <span className="text-xs font-semibold text-white/80">
                        +{siteNames.length - 4} more
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-white/80 lg:justify-start">
                  <span className="inline-flex items-center gap-1.5">
                    <CalendarDays className="h-4 w-4" />
                    {formatDiscountDate(discount.from)} – {formatDiscountDate(discount.to)}
                  </span>
                  {discount.code && (
                    <span>
                      Code{" "}
                      <span className="rounded-md border border-dashed border-white/60 px-2 py-0.5 font-mono font-bold text-white">
                        {discount.code}
                      </span>
                    </span>
                  )}
                </div>
              </div>

              {/* Right: countdown + CTA */}
              <div className="flex flex-col items-center gap-6 rounded-2xl border border-white/15 bg-black/15 p-6 backdrop-blur-sm lg:items-stretch">
                {showCountdown && (
                  <Countdown
                    from={discount.from}
                    to={discount.to}
                    size="lg"
                    className="flex flex-col items-center"
                  />
                )}
                <Link
                  href={getDiscountLink(discount)}
                  style={{ color: accent }}
                  className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-8 py-4 text-base font-bold no-underline shadow-xl shadow-black/15 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-2xl"
                >
                  {ctaText}
                  <span className="transition-transform duration-200 group-hover:translate-x-1">
                    &#8594;
                  </span>
                </Link>
              </div>
            </motion.div>
          </AnimatePresence>

          {total > 1 && (
            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                aria-label="Previous offer"
                onClick={prev}
                className="rounded-full border border-white/30 p-2 transition-colors hover:bg-white/15"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="flex gap-2">
                {discounts.map((d, i) => (
                  <button
                    key={d.id}
                    type="button"
                    aria-label={d.name}
                    aria-current={i === index}
                    onClick={() => goTo(i, i > index ? 1 : -1)}
                    className={cn(
                      "h-2.5 rounded-full transition-all duration-300",
                      i === index ? "w-8 bg-white" : "w-2.5 bg-white/30 hover:bg-white/50"
                    )}
                  />
                ))}
              </div>
              <button
                type="button"
                aria-label="Next offer"
                onClick={next}
                className="rounded-full border border-white/30 p-2 transition-colors hover:bg-white/15"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default DiscountBannerComponent;
