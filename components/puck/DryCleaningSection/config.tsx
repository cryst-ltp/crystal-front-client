"use client";

import { ComponentConfig } from "@measured/puck";
import { useRef, useState, useCallback } from "react";
import { ArrowLeftRight, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import { MediaPickerField } from "../shared/MediapickerField";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
// ─── Types ────────────────────────────────────────────────────────────────────

export interface GalleryItem {
  title: string;
  description: string;
  beforeImage: string;
  beforeImageAlt?: string;
  afterImage: string;
  afterImageAlt?: string;
}

export interface DryCleaningSectionProps {
  badgeLabel: string;
  heading: string;
  subtitle: string;
  items: GalleryItem[];
  columns: 1 | 2 | 3;
}

// ─── Puck Config ──────────────────────────────────────────────────────────────

export const DryCleaningSectionConfig: ComponentConfig<DryCleaningSectionProps> = {
  label: "Before & After Gallery",
  fields: {
    badgeLabel: {
      type: "text",
      label: "Badge Label",
    },
    heading: {
      type: "textarea",
      label: "Heading",
    },
    subtitle: {
      type: "textarea",
      label: "Subtitle",
    },
    columns: {
      type: "select",
      label: "Grid Columns",
      options: [
        { label: "1 Column", value: 1 },
        { label: "2 Columns", value: 2 },
        { label: "3 Columns", value: 3 },
      ],
    },
    items: {
      type: "array",
      label: "Gallery Items",
      getItemSummary: (item) => (item as GalleryItem).title || "Gallery Item",
      arrayFields: {
        title: { type: "text", label: "Title" },
        description: { type: "textarea", label: "Description" },
        // beforeImage / afterImage now use the Media Library picker
        beforeImage: {
          type: "custom",
          label: "Before Image",
          render: ({ value, onChange }) => (
            <MediaPickerField value={value} onChange={onChange} label="Before Image" />
          ),
        },
        beforeImageAlt: imageAltField("Before Image Alt Text"),
        afterImage: {
          type: "custom",
          label: "After Image",
          render: ({ value, onChange }) => (
            <MediaPickerField value={value} onChange={onChange} label="After Image" />
          ),
        },
        afterImageAlt: imageAltField("After Image Alt Text"),
      },
    },
  },
  defaultProps: {
    badgeLabel: "Our Work",
    heading: "See The Difference",
    subtitle: "Drag the slider to compare before and after results",
    columns: 2,
    items: [
      {
        title: "Interior Deep Clean",
        description: "Complete interior valet with stain removal and leather treatment",
        beforeImage: "/images/before_01.jpg",
        afterImage: "/images/after_01.jpg",
      },
      {
        title: "Exterior Wash & Wax",
        description: "Full exterior wash, clay bar treatment and premium wax finish",
        beforeImage: "/images/before_02.jpg",
        afterImage: "/images/after_02.jpg",
      },
      {
        title: "Engine Bay Detail",
        description: "Professional engine bay cleaning and dressing",
        beforeImage: "/images/before_03.jpg",
        afterImage: "/images/after_03.jpg",
      },
    ],
  },
  render: (props) => <DryCleaningSectionComponent {...props} />,
};

// ─── Comparison Slider ────────────────────────────────────────────────────────

function ComparisonSlider({
  beforeImage,
  afterImage,
  beforeImageAlt,
  afterImageAlt,
  title,
}: {
  beforeImage: string;
  afterImage: string;
  beforeImageAlt?: string;
  afterImageAlt?: string;
  title: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const calculatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percent = Math.min(Math.max((x / rect.width) * 100, 0), 100);
    setPosition(percent);
  }, []);

  const handleMouseDown = () => setIsDragging(true);
  const handleMouseUp = () => setIsDragging(false);

  const handleMouseMove = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!isDragging) return;
      calculatePosition(e.clientX);
    },
    [isDragging, calculatePosition]
  );

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    calculatePosition(e.clientX);
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    e.preventDefault();
    calculatePosition(e.touches[0].clientX);
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onMouseMove={handleMouseMove}
      onClick={handleClick}
      onTouchMove={handleTouchMove}
      onTouchStart={handleMouseDown}
      onTouchEnd={handleMouseUp}
      className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden cursor-ew-resize select-none touch-none group shadow-sm ring-1 ring-black/5"
      aria-label={`${title} - Before and after comparison`}
    >
      {/* After image (base layer) */}
      <img
        src={afterImage}
        alt={altText(afterImageAlt, title && `${title} - After`)}
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
      />

      {/* Before image (clipped via clip-path) */}
      <img
        src={beforeImage}
        alt={altText(beforeImageAlt, title && `${title} - Before`)}
        className="absolute inset-0 w-full h-full object-cover"
        draggable={false}
        style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
      />

      {/* Labels */}
      <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm text-gray-900 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
        Before
      </div>
      <div className="absolute top-3 right-3 flex items-center gap-1.5 bg-white/90 backdrop-blur-sm text-gray-900 px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-sm">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
        After
      </div>

      {/* Divider line */}
      <div
        className="absolute top-0 bottom-0 w-[2px] bg-white pointer-events-none z-10 shadow-[0_0_6px_rgba(0,0,0,0.25)]"
        style={{ left: `${position}%` }}
      >
        {/* Handle */}
        <span className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 bg-white text-gray-900 p-2 rounded-full shadow-lg ring-1 ring-black/10 transition-transform duration-150 group-hover:scale-110">
          <ArrowLeftRight className="w-4 h-4" />
        </span>
      </div>

      {/* Drag hint overlay */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <div className="bg-gray-900/80 backdrop-blur-sm text-white text-xs font-semibold px-3 py-1.5 rounded-full">
          Drag to compare
        </div>
      </div>
    </div>
  );
}

// ─── Gallery Card ─────────────────────────────────────────────────────────────

function GalleryCard({ item }: { item: GalleryItem }) {
  const hasImages = item.beforeImage && item.afterImage;

  return (
    <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-300">
      {hasImages ? (
        <div className="p-3">
          <ComparisonSlider
            beforeImage={item.beforeImage}
            afterImage={item.afterImage}
            beforeImageAlt={item.beforeImageAlt}
            afterImageAlt={item.afterImageAlt}
            title={item.title}
          />
        </div>
      ) : (
        <div className="aspect-[4/3] flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <ImageIcon className="w-10 h-10 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-400 text-xs">Add before & after images</p>
          </div>
        </div>
      )}

      {/* Info */}
      <div className="px-5 pb-5 pt-2">
        {item.title && (
          <h3 className="text-gray-900 font-bold text-sm uppercase tracking-wide mb-1">
            {item.title}
          </h3>
        )}
        {item.description && (
          <p className="text-gray-500 text-xs leading-relaxed">
            {item.description}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

function DryCleaningSectionComponent({
  badgeLabel = "Our Work",
  heading = "See The Difference",
  subtitle = "Drag the slider to compare before and after results",
  items = [],
  columns = 2,
}: DryCleaningSectionProps) {
  const gridCols: Record<number, string> = {
    1: "grid-cols-1 max-w-2xl mx-auto",
    2: "grid-cols-1 sm:grid-cols-2 max-w-5xl mx-auto",
    3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 max-w-7xl mx-auto",
  };

  return (
    <section className="bg-gray-50 text-gray-900 py-16 md:py-24 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12 md:mb-16">
          {badgeLabel && (
            <div className="flex items-center justify-center mb-5">
              <span className="h-px w-8 sm:w-10 bg-primary mr-3 sm:mr-4 shrink-0" />
              <span className="text-primary font-bold tracking-[0.3em] text-xs uppercase">
                {badgeLabel}
              </span>
              <span className="h-px w-8 sm:w-10 bg-primary ml-3 sm:ml-4 shrink-0" />
            </div>
          )}
          <h2 className="text-2xl sm:text-3xl md:text-4xl xl:text-[44px] font-black uppercase leading-tight mb-4 text-gray-900">
            {heading}
          </h2>
          {subtitle && (
            <p className="text-gray-500 text-sm md:text-base max-w-xl mx-auto">
              {subtitle}
            </p>
          )}
        </div>

        {/* Gallery Grid */}
        {items && items.length > 0 ? (
          <div className={cn("grid gap-5 sm:gap-6", gridCols[columns])}>
            {items.map((item, index) => (
              <GalleryCard key={index} item={item} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 max-w-xl mx-auto bg-white rounded-2xl border border-gray-200 shadow-sm">
            <ImageIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">
              No gallery items yet. Add items in the Puck editor.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}

export default DryCleaningSectionComponent;