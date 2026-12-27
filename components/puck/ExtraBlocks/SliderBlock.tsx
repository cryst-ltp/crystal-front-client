/**
 * Slider Block — image slides with optional heading, text and button.
 * Autoplay, fade/slide transition, arrows, dots, swipe and keyboard support.
 */

"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import type { ComponentConfig } from "@measured/puck";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import {
  alignField,
  colorField,
  imageField,
  numberField,
  segmentedField,
  toggleField,
} from "@/components/puck/editor/fields";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
type Slide = {
  image: string;
  imageAlt?: string;
  heading?: string;
  text?: string;
  buttonText?: string;
  buttonUrl?: string;
};

export type SliderProps = {
  slides: Slide[];
  height?: number;
  mobileHeight?: number;
  transition?: "slide" | "fade";
  autoplay?: boolean;
  interval?: number;
  pauseOnHover?: boolean;
  showArrows?: boolean;
  showDots?: boolean;
  contentAlign?: "left" | "center" | "right";
  verticalPosition?: "top" | "center" | "bottom";
  textColor?: string;
  overlayColor?: string;
  overlayOpacity?: number;
  buttonColor?: string;
  buttonTextColor?: string;
  headingSize?: number;
  radius?: number;
  fullWidth?: boolean;
};

function SliderView(p: SliderProps & { isEditing?: boolean }) {
  const {
    slides = [],
    height = 520,
    mobileHeight = 380,
    transition = "slide",
    autoplay = true,
    interval = 5,
    pauseOnHover = true,
    showArrows = true,
    showDots = true,
    contentAlign = "center",
    verticalPosition = "center",
    textColor = "#FFFFFF",
    overlayColor = "#000000",
    overlayOpacity = 40,
    buttonColor = "#FACC15",
    buttonTextColor = "#111827",
    headingSize = 48,
    radius = 0,
    fullWidth = true,
    isEditing,
  } = p;

  const count = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const current = count ? Math.min(index, count - 1) : 0;
  const go = useCallback((i: number) => setIndex(((i % count) + count) % count), [count]);

  useEffect(() => {
    if (!autoplay || isEditing || paused || count < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % count), Math.max(2, interval) * 1000);
    return () => clearInterval(t);
  }, [autoplay, isEditing, paused, count, interval]);

  if (!count) {
    return (
      <div className="mx-auto flex h-64 max-w-7xl items-center justify-center rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 text-sm text-gray-400">
        Add slides in the Slides list →
      </div>
    );
  }

  const justify = contentAlign === "center" ? "center" : contentAlign === "right" ? "flex-end" : "flex-start";
  const items = verticalPosition === "top" ? "flex-start" : verticalPosition === "bottom" ? "flex-end" : "center";

  return (
    <section className={cn("w-full", !fullWidth && "mx-auto max-w-7xl px-4 py-6")}>
      <div
        className="group relative h-[var(--sl-m)] w-full overflow-hidden bg-gray-900 md:h-[var(--sl-d)]"
        style={{ "--sl-d": `${height}px`, "--sl-m": `${mobileHeight}px`, borderRadius: radius } as CSSProperties}
        onMouseEnter={() => pauseOnHover && setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1));
          touchX.current = null;
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(current + 1);
          if (e.key === "ArrowLeft") go(current - 1);
        }}
        tabIndex={0}
        role="region"
        aria-roledescription="carousel"
      >
        <div
          className={cn("h-full", transition === "slide" && "flex transition-transform duration-700 ease-out")}
          style={transition === "slide" ? { transform: `translateX(-${current * 100}%)` } : undefined}
        >
          {slides.map((s, i) => (
            <div
              key={i}
              aria-hidden={i !== current}
              className={cn(
                "relative h-full w-full shrink-0",
                transition === "fade" && "absolute inset-0 transition-opacity duration-700",
                transition === "fade" && (i === current ? "opacity-100" : "pointer-events-none opacity-0")
              )}
            >
              {s.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={s.image}
                  alt={altText(s.imageAlt, s.heading)}
                  loading={i === 0 ? "eager" : "lazy"}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-[#0D32A3] to-[#071a57]" />
              )}
              <div className="absolute inset-0" style={{ background: overlayColor, opacity: overlayOpacity / 100 }} />
              <div
                className="relative z-10 mx-auto flex h-full max-w-7xl px-6 py-12 md:px-12"
                style={{ justifyContent: justify, alignItems: items, textAlign: contentAlign }}
              >
                <div className="max-w-2xl" style={{ color: textColor }}>
                  {s.heading && (
                    <h2
                      className="font-bold leading-tight text-[length:var(--sl-h-m)] md:text-[length:var(--sl-h)]"
                      style={{ "--sl-h": `${headingSize}px`, "--sl-h-m": `${Math.max(24, Math.round(headingSize * 0.62))}px` } as CSSProperties}
                    >
                      {s.heading}
                    </h2>
                  )}
                  {s.text && <p className="mt-4 whitespace-pre-line text-base opacity-90 md:text-lg">{s.text}</p>}
                  {s.buttonText && (
                    <a
                      href={s.buttonUrl || "#"}
                      tabIndex={i === current ? 0 : -1}
                      className="mt-7 inline-flex items-center rounded-lg px-7 py-3 font-semibold shadow-lg transition hover:-translate-y-0.5 hover:brightness-105"
                      style={{ background: buttonColor, color: buttonTextColor }}
                    >
                      {s.buttonText}
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {showArrows && count > 1 && (
          <>
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => go(current - 1)}
              className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/20 p-2.5 text-white backdrop-blur transition hover:bg-white/35 md:left-5"
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => go(current + 1)}
              className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/20 p-2.5 text-white backdrop-blur transition hover:bg-white/35 md:right-5"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}

        {showDots && count > 1 && (
          <div className="absolute inset-x-0 bottom-5 z-20 flex justify-center gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => go(i)}
                className={cn("h-2.5 rounded-full transition-all", i === current ? "w-8 bg-white" : "w-2.5 bg-white/50 hover:bg-white/80")}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export const SliderBlockConfig: ComponentConfig<SliderProps> = {
  label: "Slider",
  fields: {
    slides: {
      type: "array",
      label: "Slides",
      arrayFields: {
        image: imageField("Background image"),
        imageAlt: imageAltField(),
        heading: { type: "text", label: "Heading" },
        text: { type: "textarea", label: "Text" },
        buttonText: { type: "text", label: "Button text" },
        buttonUrl: { type: "text", label: "Button URL" },
      },
      defaultItemProps: { image: "", imageAlt: "", heading: "New slide", text: "", buttonText: "", buttonUrl: "" },
      getItemSummary: (s, i) => s?.heading || `Slide ${(i ?? 0) + 1}`,
    },
    height: numberField("Height — desktop", { min: 200, max: 900, step: 10, unit: "px", presets: [400, 520, 600, 720] }),
    mobileHeight: numberField("Height — mobile", { min: 160, max: 800, step: 10, unit: "px", presets: [300, 380, 460] }),
    transition: segmentedField("Transition", [
      { label: "Slide", value: "slide" },
      { label: "Fade", value: "fade" },
    ]),
    autoplay: toggleField("Autoplay"),
    interval: numberField("Seconds per slide", { min: 2, max: 20, unit: "s", presets: [3, 5, 7, 10] }),
    pauseOnHover: toggleField("Pause on hover"),
    showArrows: toggleField("Show arrows"),
    showDots: toggleField("Show dots"),
    contentAlign: alignField("Text alignment"),
    verticalPosition: segmentedField("Text position", [
      { label: "Top", value: "top" },
      { label: "Middle", value: "center" },
      { label: "Bottom", value: "bottom" },
    ]),
    headingSize: numberField("Heading size", { min: 20, max: 96, unit: "px", presets: [32, 40, 48, 64] }),
    textColor: colorField("Text color"),
    overlayColor: colorField("Overlay color"),
    overlayOpacity: numberField("Overlay darkness", { min: 0, max: 90, step: 5, unit: "%" }),
    buttonColor: colorField("Button color"),
    buttonTextColor: colorField("Button text color"),
    radius: numberField("Corner radius", { min: 0, max: 40, unit: "px", presets: [0, 12, 24] }),
    fullWidth: toggleField("Full width (edge to edge)"),
  },
  defaultProps: {
    slides: [
      { image: "", heading: "Showroom shine, every time", text: "Professional hand car wash & valeting.", buttonText: "Book now", buttonUrl: "/booking" },
      { image: "", heading: "Interior deep clean", text: "Seats, carpets and dashboard — refreshed.", buttonText: "See services", buttonUrl: "/services" },
    ],
    height: 520,
    mobileHeight: 380,
    transition: "slide",
    autoplay: true,
    interval: 5,
    pauseOnHover: true,
    showArrows: true,
    showDots: true,
    contentAlign: "center",
    verticalPosition: "center",
    headingSize: 48,
    textColor: "#FFFFFF",
    overlayColor: "#000000",
    overlayOpacity: 40,
    buttonColor: "#FACC15",
    buttonTextColor: "#111827",
    radius: 0,
    fullWidth: true,
  },
  resolveFields: (data, { fields }) => {
    if (data.props.autoplay !== false) return fields;
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { interval, pauseOnHover, ...rest } = fields;
    return rest as typeof fields;
  },
  render: ({ puck, ...props }) => <SliderView {...(props as SliderProps)} isEditing={puck?.isEditing} />,
};
