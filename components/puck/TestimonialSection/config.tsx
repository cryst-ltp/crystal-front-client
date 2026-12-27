"use client";

/**
 * Testimonial Section Puck Component
 * Design: Dark cinematic background, animated carousel + grid layout
 */

import { ComponentConfig } from "@measured/puck";
import { useState, useEffect, useCallback } from "react";
import { Quote, ChevronLeft, ChevronRight, Star } from "lucide-react";
import { cn } from "@/lib/utils/helpers";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
/* ------------------------------------------------------------------ */
/*  Types                                                               */
/* ------------------------------------------------------------------ */

interface Testimonial {
  id: string;
  quote: string;
  author: string;
  role: string;
  rating?: number;
}

interface TestimonialSectionProps {
  title: string;
  subtitle: string;
  testimonials: Testimonial[];
  layout: "slider" | "grid";
  backgroundImage?: string;
  backgroundImageAlt?: string;
}

/* ------------------------------------------------------------------ */
/*  Puck Config                                                         */
/* ------------------------------------------------------------------ */

export const TestimonialSectionConfig: ComponentConfig<TestimonialSectionProps> = {
  label: "Testimonial Section",
  fields: {
    title: { type: "text" },
    subtitle: { type: "text" },
    backgroundImage: { type: "text" },
    backgroundImageAlt: imageAltField("Background Image Alt Text"),
    layout: {
      type: "select",
      options: [
        { label: "Slider", value: "slider" },
        { label: "Grid", value: "grid" },
      ],
    },
    testimonials: {
      type: "array",
      getItemSummary: (item) => item.author || "Testimonial",
      arrayFields: {
        id: { type: "text" },
        quote: { type: "textarea" },
        author: { type: "text" },
        role: { type: "text" },
        rating: { type: "number" },
      },
    },
  },
  defaultProps: {
    title: "What Our Clients Say",
    subtitle: "Testimonials",
    backgroundImage: "/images/serv_05.jpg",
    layout: "slider",
    testimonials: [
      {
        id: "1",
        quote:
          "Working with this team has been an absolute game-changer for our business. Their attention to detail and creative thinking brought our vision to life in ways we never imagined possible.",
        author: "Patric Stone",
        role: "Freelancer",
        rating: 5,
      },
      {
        id: "2",
        quote:
          "Exceptional quality and outstanding support throughout the entire project. The results exceeded our expectations and our clients have noticed the difference immediately.",
        author: "Jessica Alba",
        role: "Designer",
        rating: 5,
      },
      {
        id: "3",
        quote:
          "From concept to delivery, the process was seamless and professional. I highly recommend their services to anyone looking for top-tier work and a reliable partner.",
        author: "Michael Doe",
        role: "Entrepreneur",
        rating: 4,
      },
    ],
  },
  render: (props) => <TestimonialSectionComponent {...props} />,
};

/* ------------------------------------------------------------------ */
/*  Star Rating                                                         */
/* ------------------------------------------------------------------ */

function StarRating({ rating = 0 }: { rating?: number }) {
  return (
    <div className="flex gap-1 justify-center mb-4">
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
/*  Slider Layout                                                       */
/* ------------------------------------------------------------------ */

function SliderLayout({
  testimonials,
}: {
  testimonials: Testimonial[];
}) {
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
    () =>
      goTo(
        (prev) => (prev - 1 + testimonials.length) % testimonials.length
      ),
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
        {t.rating && <StarRating rating={t.rating} />}

        <p className="text-sm md:text-base leading-relaxed text-gray-300 mb-10 max-w-3xl mx-auto italic">
          &ldquo;{t.quote}&rdquo;
        </p>

    

        <h5 className="text-blue-400 font-black uppercase tracking-widest text-sm mb-1">
          {t.author}
        </h5>
        <span className="text-xs text-gray-400 font-bold uppercase tracking-widest">
          {t.role}
        </span>
      </div>

      {/* Prev / Next buttons */}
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
/*  Grid Layout                                                         */
/* ------------------------------------------------------------------ */

function GridLayout({ testimonials }: { testimonials: Testimonial[] }) {
  return (
    <div className="max-w-7xl mx-auto px-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {testimonials.map((t) => (
        <div
          key={t.id}
          className="relative bg-white/5 border border-white/10 backdrop-blur-sm rounded-2xl p-8 hover:bg-white/10 transition-all duration-300 group"
        >
          {/* Top quote decoration */}
          <Quote className="absolute top-5 right-6 w-8 h-8 text-blue-500/20 group-hover:text-blue-500/40 transition-colors" />

          {t.rating && <StarRating rating={t.rating} />}

          <p className="text-gray-300 mb-8 italic leading-relaxed text-sm">
            &ldquo;{t.quote}&rdquo;
          </p>

          {/* Author */}
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-blue-600 flex items-center justify-center font-black text-xl text-white border-2 border-blue-400 flex-shrink-0">
              {t.author.charAt(0)}
            </div>
            <div>
              <p className="font-black text-blue-400 uppercase tracking-widest text-xs mb-0.5">
                {t.author}
              </p>
              <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">
                {t.role}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                      */
/* ------------------------------------------------------------------ */

function TestimonialSectionComponent({
  title,
  subtitle,
  testimonials,
  layout = "slider",
  backgroundImage,
  backgroundImageAlt,
}: TestimonialSectionProps) {
  return (
    <section className="relative bg-black text-white lg:py-24 md:py-20 py-16 overflow-hidden">
      {/* Background image + overlay */}
      <div className="absolute inset-0">
        {backgroundImage && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={backgroundImage}
            alt={altText(backgroundImageAlt)}
            className="w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-black/80" />
        {/* Subtle radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(37,99,235,0.08)_0%,_transparent_70%)]" />
      </div>

      {/* Content */}
      <div className="relative z-10">
        {/* Section header */}
        <div className="text-center mb-14 px-4">
          {subtitle && (
            <span className="text-sm font-semibold uppercase tracking-widest text-blue-400 block mb-3">
              {subtitle}
            </span>
          )}
          <h2 className="text-3xl md:text-4xl font-black">{title}</h2>
          <div className="mt-4 flex justify-center gap-1">
            <span className="block w-8 h-0.5 bg-blue-500 rounded-full" />
            <span className="block w-2 h-0.5 bg-blue-300/50 rounded-full" />
          </div>
        </div>

        {/* Layout switch */}
        {testimonials && testimonials.length > 0 ? (
          layout === "slider" ? (
            <SliderLayout testimonials={testimonials} />
          ) : (
            <GridLayout testimonials={testimonials} />
          )
        ) : (
          <div className="text-center py-12 max-w-xl mx-auto bg-white/5 rounded-2xl border border-white/10">
            <p className="text-gray-400">
              No testimonials added yet. Add testimonials in the Puck editor.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default TestimonialSectionComponent;