/**
 * Hero Slider Puck Component
 * Renders the hero slider section
 * Updated: Reduced viewport height so next section peeks in view + improved responsiveness
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { useEffect, useRef, useState } from "react";
import { HeroSliderProps, HeroSlide } from "@/components/puck/libs/types";
import { cn } from "@/lib/utils/helpers";
import { Calendar } from "lucide-react";

export const HeroSliderConfig: ComponentConfig<HeroSliderProps> = {
  label: "Hero Section",
  fields: {
    slides: {
      type: "array",
      getItemSummary: (item) => item.title || "Slide",
      arrayFields: {
        id: { type: "text" },
        title: { type: "text" },
        subtitle: { type: "text" },
        description: { type: "textarea" },
        backgroundType: {
          type: "select",
          options: [
            { label: "Gradient", value: "gradient" },
            { label: "Image", value: "image" },
            { label: "Video", value: "video" },
          ],
        },
        backgroundImage: { type: "text" },
        backgroundVideo: { type: "text" },
        overlayOpacity: {
          type: "select",
          options: [
            { label: "None (0%)", value: "0" },
            { label: "Light (20%)", value: "20" },
            { label: "Medium (40%)", value: "40" },
            { label: "Dark (60%)", value: "60" },
            { label: "Very Dark (80%)", value: "80" },
          ],
        },
        ctaText: { type: "text" },
        ctaLink: { type: "text" },
        ctaSecondaryText: { type: "text" },
        ctaSecondaryLink: { type: "text" },
      },
    },
    autoplay: {
      type: "radio",
      options: [
        { label: "Yes", value: true },
        { label: "No", value: false },
      ],
    },
    autoplayInterval: { type: "number" },
    showArrows: {
      type: "radio",
      options: [
        { label: "Yes", value: true },
        { label: "No", value: false },
      ],
    },
    showDots: {
      type: "radio",
      options: [
        { label: "Yes", value: true },
        { label: "No", value: false },
      ],
    },
  },
  defaultProps: {
    slides: [],
    autoplay: true,
    autoplayInterval: 5000,
    showArrows: true,
    showDots: true,
  },
  render: ({ slides, autoplay, autoplayInterval, showArrows, showDots }) => (
    <HeroSliderComponent
      slides={slides}
      autoplay={autoplay}
      autoplayInterval={autoplayInterval}
      showArrows={showArrows}
      showDots={showDots}
    />
  ),
};

// ─── Overlay opacity map ─────────────────────────────────────────────────────
const overlayOpacityMap: Record<string, string> = {
  "0": "bg-black/0",
  "20": "bg-black/20",
  "40": "bg-black/40",
  "60": "bg-black/60",
  "80": "bg-black/80",
};

// ─── Shared height classes ───────────────────────────────────────────────────
// Reduced from 65/70/80/85vh so the next section peeks in on all breakpoints.
const HERO_HEIGHT =
  "min-h-[50vh] sm:min-h-[55vh] md:min-h-[60vh] lg:min-h-[65vh] xl:min-h-[70vh]";

// ─── Single Slide Background ──────────────────────────────────────────────────
function SlideBackground({ slide }: { slide: HeroSlide }) {
  const bgType =
    slide.backgroundType ?? (slide.backgroundImage ? "image" : "gradient");

  if (bgType === "video" && slide.backgroundVideo) {
    return (
      <video
        className="absolute inset-0 w-full h-full object-cover"
        src={slide.backgroundVideo}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />
    );
  }

  if (bgType === "image" && slide.backgroundImage) {
    return (
      <div
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${slide.backgroundImage})` }}
      />
    );
  }

  // Default gradient — matches the red brand gradient used in default design
  return (
    <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-800" />
  );
}

// ─── Main Slider Component ────────────────────────────────────────────────────
function HeroSliderComponent({
  slides,
  autoplay = true,
  autoplayInterval = 5000,
  showArrows = true,
  showDots = true,
}: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const total = slides?.length ?? 0;

  const goTo = (index: number) => setActiveIndex((index + total) % total);
  const prev = () => goTo(activeIndex - 1);
  const next = () => goTo(activeIndex + 1);

  // Autoplay
  useEffect(() => {
    if (!autoplay || total <= 1) return;
    timerRef.current = setInterval(() => {
      setActiveIndex((i) => (i + 1) % total);
    }, autoplayInterval);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [autoplay, autoplayInterval, total]);

  // ── Empty / Default State ─────────────────────────────────────────────────
  if (!slides || total === 0) {
    return (
      <section
        id="home"
        className={cn(
          "relative w-full overflow-hidden flex flex-col items-center justify-center",
          HERO_HEIGHT
        )}
      >
        {/* Background Video */}
        <video
          className="absolute inset-0 w-full h-full object-cover"
          src="/images/hero-section-video.MP4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-black/40 z-10" />

        {/* Content */}
        <div className="relative z-20 h-full flex items-center justify-center text-center">
          <div className="max-w-5xl mx-auto px-4 text-white animate-heroSlide">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold uppercase mt-2 mb-4 leading-tight">
              Crystal Valet Car Wash
            </h1>

            <p className="max-w-2xl mx-auto text-base sm:text-lg md:text-xl mb-6 lg:mb-8 text-gray-100 drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
              High-performance valet and detailing services powered by modern
              equipment, eco-friendly processes, and precision execution.
            </p>

            <div className="flex flex-wrap justify-center gap-4">
              <a
                href="#booking"
                className="flex lg:text-[18px] text-[14px] sm:text-[16px] items-center gap-2 px-6 sm:px-8 lg:px-10 py-3 lg:py-4 rounded-full bg-white text-black hover:bg-gray-200 uppercase text-xs font-extrabold tracking-widest transition-all duration-300"
              >
                <Calendar size={18} />
                Book Now
              </a>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // ── Dynamic State — same layout/style as Default ──────────────────────────
  return (
    <section
      id="home"
      className={cn("relative w-full overflow-hidden", HERO_HEIGHT)}
    >
      {/* ── Slides ───────────────────────────────────────────────────────── */}
      {slides.map((slide, index) => (
        <div
          key={slide.id ?? index}
          className={cn(
            "absolute inset-0 transition-opacity duration-1000",
            index === activeIndex ? "opacity-100 z-10" : "opacity-0 z-0"
          )}
          aria-hidden={index !== activeIndex}
        >
          {/* Background: video / image / gradient */}
          <SlideBackground slide={slide} />

          {/* Overlay */}
          <div
            className={cn(
              "absolute inset-0",
              overlayOpacityMap[slide.overlayOpacity ?? "40"] ?? "bg-black/40"
            )}
          />

          {/* Content — mirrors Default design, tighter vertical rhythm */}
          <div className="relative z-20 h-full flex items-center justify-center text-center">
            <div className="max-w-5xl mx-auto px-4 text-white animate-heroSlide">

              {/* Optional subtitle */}
              {slide.subtitle && (
                <span className="uppercase tracking-[0.3em] text-blue-400 font-semibold text-xs sm:text-sm">
                  {slide.subtitle}
                </span>
              )}

              {/* Title — scaled down for shorter hero */}
              <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold uppercase mt-3 mb-4 leading-tight">
                {slide.title}
              </h1>

              {/* Description */}
              {slide.description && (
                <p className="max-w-2xl mx-auto text-sm sm:text-base md:text-lg mb-6 text-gray-100 drop-shadow-[0_2px_10px_rgba(0,0,0,0.5)]">
                  {slide.description}
                </p>
              )}

              {/* CTAs */}
              <div className="flex flex-wrap justify-center gap-3 sm:gap-4">
                {/* Optional primary CTA */}
                {slide.ctaText && slide.ctaLink && (
                  <a
                    href={slide.ctaLink}
                    className="flex items-center gap-2 px-6 sm:px-8 lg:px-10 py-3 lg:py-4 rounded-full bg-red-600 hover:bg-red-700 text-white uppercase text-[10px] sm:text-xs font-extrabold tracking-widest transition-all duration-300"
                  >
                    {slide.ctaText}
                  </a>
                )}

                {/* Optional secondary CTA */}
                {slide.ctaSecondaryText && slide.ctaSecondaryLink && (
                  <a
                    href={slide.ctaSecondaryLink}
                    className="flex items-center gap-2 px-6 sm:px-8 lg:px-10 py-3 lg:py-4 rounded-full bg-white/10 hover:bg-white/20 text-white uppercase text-[10px] sm:text-xs font-extrabold tracking-widest transition-all duration-300 backdrop-blur-sm border border-white/30"
                  >
                    {slide.ctaSecondaryText}
                  </a>
                )}

                {/* Always-present Book Now */}
                <a
                  href="#booking"
                  className="flex items-center gap-2 px-6 sm:px-8 lg:px-10 py-3 lg:py-4 rounded-full bg-white text-black hover:bg-gray-200 uppercase text-[10px] sm:text-xs font-extrabold tracking-widest transition-all duration-300"
                >
                  <Calendar size={18} />
                  Book Now
                </a>
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* ── Arrows ───────────────────────────────────────────────────────── */}
      {showArrows && total > 1 && (
        <>
          <button
            onClick={prev}
            aria-label="Previous slide"
            className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <button
            onClick={next}
            aria-label="Next slide"
            className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white/20 hover:bg-white/40 rounded-full flex items-center justify-center text-white transition-colors"
          >
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </>
      )}

      {/* ── Dots ─────────────────────────────────────────────────────────── */}
      {showDots && total > 1 && (
        <div className="absolute bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goTo(index)}
              aria-label={`Go to slide ${index + 1}`}
              className={cn(
                "w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full transition-all duration-300",
                index === activeIndex
                  ? "bg-white scale-125"
                  : "bg-white/40 hover:bg-white/60"
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default HeroSliderComponent;