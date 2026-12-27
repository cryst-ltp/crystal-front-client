/**
 * Testimonial Section Component (Reusable)
 */

"use client";

import { useState, useEffect, useCallback } from "react";
import { Quote, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Testimonial } from "@/lib/puck/types";
import { cn } from "@/lib/utils/helpers";

import { altText } from "@/components/puck/shared/imageAlt";
interface TestimonialSectionComponentProps {
  title: string;
  subtitle?: string;
  testimonials: Testimonial[];
  layout?: "grid" | "carousel" | "list";
  className?: string;
}

/* ------------------------------------------------------------------ */
/*  Star Rating                                                         */
/* ------------------------------------------------------------------ */

function StarRating({ rating = 0, center = false }: { rating?: number; center?: boolean }) {
  return (
    <div className={cn("flex gap-1 mb-4", center && "justify-center")}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={cn(
            "w-4 h-4",
            i <= rating ? "text-yellow-400 fill-yellow-400" : "text-gray-600"
          )}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Avatar                                                              */
/* ------------------------------------------------------------------ */

function Avatar({
  image,
  author,
  size = "md",
}: {
  image?: string;
  author: string;
  size?: "sm" | "md";
}) {
  const dim = size === "md" ? "w-20 h-20" : "w-14 h-14";
  const text = size === "md" ? "text-2xl" : "text-xl";

  if (image) {
    return (
      <img
        src={image}
        alt={altText(author)}
        className={cn(dim, "rounded-full object-cover border-2 border-blue-500")}
      />
    );
  }
  return (
    <div
      className={cn(
        dim,
        text,
        "rounded-full bg-blue-600 border-2 border-blue-400 flex items-center justify-center font-black text-white flex-shrink-0"
      )}
    >
      {author.charAt(0)}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Carousel Layout                                                     */
/* ------------------------------------------------------------------ */

function CarouselLayout({ testimonials }: { testimonials: Testimonial[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const goTo = useCallback(
    (fn: (prev: number) => number) => {
      if (isAnimating) return;
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentIndex(fn);
        setIsAnimating(false);
      }, 350);
    },
    [isAnimating]
  );

  const handleNext = useCallback(
    () => goTo((prev) => (prev + 1) % testimonials.length),
    [goTo, testimonials.length]
  );

  const handlePrev = useCallback(
    () => goTo((prev) => (prev - 1 + testimonials.length) % testimonials.length),
    [goTo, testimonials.length]
  );

  useEffect(() => {
    const interval = setInterval(handleNext, 6000);
    return () => clearInterval(interval);
  }, [handleNext]);

  if (!testimonials.length) return null;

  const t = testimonials[currentIndex];

  return (
    <div className="relative max-w-4xl mx-auto px-12 md:px-16 text-center">
      {/* Decorative quotes */}
      <Quote className="absolute -left-2 md:left-0 top-0 w-10 h-10 text-white/15 rotate-180 hidden md:block" />
      <Quote className="absolute -right-2 md:right-0 top-0 w-10 h-10 text-white/15 hidden md:block" />

      {/* Animated content */}
      <div
        style={{
          transition: "opacity 0.35s ease, transform 0.35s ease",
          opacity: isAnimating ? 0 : 1,
          transform: isAnimating ? "translateY(12px)" : "translateY(0)",
        }}
      >
        {t.rating && <StarRating rating={t.rating} center />}

        <p className="text-sm md:text-base leading-relaxed text-gray-300 mb-10 max-w-3xl mx-auto italic">
          &ldquo;{t.quote}&rdquo;
        </p>

        {/* Client */}
        <div className="flex flex-col items-center">
          <Avatar image={t.image} author={t.author} size="md" />
          <h5 className="text-blue-400 font-black uppercase tracking-widest text-sm mt-4 mb-1">
            {t.author}
          </h5>
          {t.role && (
            <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">
              {t.role}
            </span>
          )}
        </div>
      </div>

      {/* Prev / Next */}
      <button
        onClick={handlePrev}
        aria-label="Previous testimonial"
        className="absolute left-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white transition flex items-center justify-center shadow-lg"
      >
        <ChevronLeft className="w-5 h-5 text-black" />
      </button>
      <button
        onClick={handleNext}
        aria-label="Next testimonial"
        className="absolute right-0 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/90 hover:bg-white transition flex items-center justify-center shadow-lg"
      >
        <ChevronRight className="w-5 h-5 text-black" />
      </button>

      {/* Dot indicators */}
      <div className="flex justify-center gap-2 mt-8">
        {testimonials.map((_, i) => (
          <button
            key={i}
            onClick={() => goTo(() => i)}
            aria-label={`Go to testimonial ${i + 1}`}
            className={cn(
              "rounded-full transition-all duration-300",
              i === currentIndex
                ? "w-6 h-2 bg-blue-500"
                : "w-2 h-2 bg-white/30 hover:bg-white/50"
            )}
          />
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Grid / List Layout                                                  */
/* ------------------------------------------------------------------ */

function CardLayout({
  testimonials,
  list = false,
}: {
  testimonials: Testimonial[];
  list?: boolean;
}) {
  return (
    <div
      className={cn(
        "grid gap-6",
        list
          ? "md:grid-cols-1 max-w-4xl mx-auto"
          : "md:grid-cols-2 lg:grid-cols-3"
      )}
    >
      {testimonials.map((t) => (
        <div
          key={t.id}
          className="relative bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl p-8 hover:bg-white/10 transition-all duration-300 group"
        >
          {/* Decorative quote */}
          <Quote className="absolute top-5 right-6 w-8 h-8 text-blue-500/20 group-hover:text-blue-500/40 transition-colors" />

          {t.rating && <StarRating rating={t.rating} />}

          <p className="text-gray-300 mb-8 italic leading-relaxed text-sm">
            &ldquo;{t.quote}&rdquo;
          </p>

          {/* Author */}
          <div className="flex items-center gap-4">
            <Avatar image={t.image} author={t.author} size="sm" />
            <div>
              <p className="font-black text-blue-400 uppercase tracking-widest text-xs mb-0.5">
                {t.author}
              </p>
              {t.role && (
                <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">
                  {t.role}
                </p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Export                                                         */
/* ------------------------------------------------------------------ */

export function TestimonialSection({
  title,
  subtitle,
  testimonials,
  layout = "grid",
  className,
}: TestimonialSectionComponentProps) {
  return (
    <section
      className={cn(
        "relative bg-black text-white lg:py-24 md:py-20 py-16 overflow-hidden",
        className
      )}
    >
      {/* Subtle radial glow */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(37,99,235,0.07)_0%,_transparent_70%)]" />

      <div className="relative z-10 container mx-auto px-4">
        {/* Header */}
        <div className="text-center mb-14">
          {subtitle && (
            <span className="text-sm font-semibold uppercase tracking-widest text-blue-400 block mb-3">
              {subtitle}
            </span>
          )}
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-black">{title}</h2>
          <div className="mt-4 flex justify-center gap-1">
            <span className="block w-8 h-0.5 bg-blue-500 rounded-full" />
            <span className="block w-2 h-0.5 bg-blue-300/50 rounded-full" />
          </div>
        </div>

        {/* Layout */}
        {testimonials && testimonials.length > 0 ? (
          layout === "carousel" ? (
            <CarouselLayout testimonials={testimonials} />
          ) : (
            <CardLayout testimonials={testimonials} list={layout === "list"} />
          )
        ) : (
          <div className="text-center py-12 bg-white/5 rounded-2xl border border-white/10 max-w-xl mx-auto">
            <p className="text-gray-400">No testimonials to display.</p>
          </div>
        )}
      </div>
    </section>
  );
}

export default TestimonialSection;