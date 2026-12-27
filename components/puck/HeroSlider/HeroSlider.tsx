/**
 * Hero Slider Component (Reusable)
 * Can be used outside of Puck as well
 */

"use client";

import { HeroSlide } from "@/lib/puck/types";
import { cn } from "@/lib/utils/helpers";

interface HeroSliderComponentProps {
  slides: HeroSlide[];
  autoplay?: boolean;
  autoplayInterval?: number;
  showArrows?: boolean;
  showDots?: boolean;
  className?: string;
}

export function HeroSlider({
  slides,
  autoplay = true,
  autoplayInterval = 5000,
  showArrows = true,
  showDots = true,
  className,
}: HeroSliderComponentProps) {
  if (!slides || slides.length === 0) {
    return (
      <section className={cn("relative h-[600px] bg-gradient-to-r from-red-600 to-red-800 flex items-center justify-center", className)}>
        <div className="text-center text-white px-4">
          <h1 className="text-5xl md:text-6xl font-black mb-4">
            Crystal Valet oi
          </h1>
          <p className="text-xl md:text-2xl font-light">
            Professional Car Valeting Services
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className={cn("relative h-[600px] md:h-[700px] overflow-hidden bg-gray-900", className)}>
      {slides.map((slide, index) => (
        <div
          key={slide.id}
          className={cn(
            "absolute inset-0 transition-opacity duration-1000",
            index === 0 ? "opacity-100" : "opacity-0"
          )}
        >
          {/* Background Image */}
          {slide.backgroundImage ? (
            <div
              className="absolute inset-0 bg-cover bg-center"
              style={{ backgroundImage: `url(${slide.backgroundImage})` }}
            />
          ) : (
            <div className="absolute inset-0 bg-gradient-to-r from-red-600 to-red-800" />
          )}

          {/* Overlay */}
          <div className="absolute inset-0 bg-black/40" />

          {/* Content */}
          <div className="relative h-full container mx-auto px-4 flex items-center">
            <div className="max-w-3xl text-white">
              {slide.subtitle && (
                <p className="text-lg md:text-xl font-medium mb-2 text-red-300">
                  {slide.subtitle}
                </p>
              )}

              <h1 className="text-4xl md:text-6xl lg:text-7xl font-black mb-4 leading-tight">
                {slide.title}
              </h1>

              {slide.description && (
                <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl">
                  {slide.description}
                </p>
              )}

              <div className="flex flex-wrap gap-4">
                {slide.ctaText && slide.ctaLink && (
                  <a
                    href={slide.ctaLink}
                    className="px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors duration-200"
                  >
                    {slide.ctaText}
                  </a>
                )}

                {slide.ctaSecondaryText && slide.ctaSecondaryLink && (
                  <a
                    href={slide.ctaSecondaryLink}
                    className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white font-bold rounded-lg transition-colors duration-200 backdrop-blur-sm"
                  >
                    {slide.ctaSecondaryText}
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Arrows */}
      {showArrows && slides.length > 1 && (
        <>
          <button className="absolute left-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button className="absolute right-4 top-1/2 -translate-y-1/2 w-12 h-12 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </>
      )}

      {/* Dots */}
      {showDots && slides.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
          {slides.map((_, index) => (
            <button
              key={index}
              className={cn(
                "w-3 h-3 rounded-full transition-colors",
                index === 0 ? "bg-white" : "bg-white/40 hover:bg-white/60"
              )}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default HeroSlider;
