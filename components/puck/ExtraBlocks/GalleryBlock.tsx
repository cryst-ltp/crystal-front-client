/**
 * Gallery Block — responsive image grid or masonry with captions and a lightbox.
 */

"use client";

import { useCallback, useEffect, useState, type CSSProperties } from "react";
import type { ComponentConfig } from "@measured/puck";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import {
  colorField,
  imageField,
  numberField,
  segmentedField,
  toggleField,
} from "@/components/puck/editor/fields";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
type GalleryImage = { src: string; alt?: string; caption?: string };

export type GalleryProps = {
  title?: string;
  images: GalleryImage[];
  layout?: "grid" | "masonry";
  columns?: number;
  tabletColumns?: number;
  mobileColumns?: number;
  gap?: number;
  ratio?: "1/1" | "4/3" | "3/2" | "16/9" | "3/4";
  radius?: number;
  captions?: "below" | "overlay" | "none";
  hoverZoom?: boolean;
  lightbox?: boolean;
  captionColor?: string;
};

function Lightbox({
  images,
  index,
  onClose,
  onNav,
}: {
  images: GalleryImage[];
  index: number;
  onClose: () => void;
  onNav: (dir: 1 | -1) => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") onNav(1);
      if (e.key === "ArrowLeft") onNav(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose, onNav]);

  const img = images[index];
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <button
        type="button"
        aria-label="Close"
        className="absolute right-4 top-4 rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
        onClick={onClose}
      >
        <X size={22} />
      </button>
      {images.length > 1 && (
        <>
          <button
            type="button"
            aria-label="Previous"
            className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
            onClick={(e) => {
              e.stopPropagation();
              onNav(-1);
            }}
          >
            <ChevronLeft size={24} />
          </button>
          <button
            type="button"
            aria-label="Next"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
            onClick={(e) => {
              e.stopPropagation();
              onNav(1);
            }}
          >
            <ChevronRight size={24} />
          </button>
        </>
      )}
      <figure className="max-h-full max-w-6xl" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={img.src} alt={altText(img.alt, img.caption)} className="max-h-[82vh] w-auto rounded-lg object-contain shadow-2xl" />
        <figcaption className="mt-3 text-center text-sm text-white/80">
          {img.caption && <span className="mr-2">{img.caption}</span>}
          <span className="text-white/50">
            {index + 1} / {images.length}
          </span>
        </figcaption>
      </figure>
    </div>
  );
}

function GalleryView(p: GalleryProps & { isEditing?: boolean }) {
  const {
    title,
    images: rawImages = [],
    layout = "grid",
    columns = 3,
    tabletColumns = 2,
    mobileColumns = 1,
    gap = 16,
    ratio = "4/3",
    radius = 12,
    captions = "overlay",
    hoverZoom = true,
    lightbox = true,
    captionColor = "#334155",
    isEditing,
  } = p;

  const images = rawImages.filter((i) => i?.src);
  const shown = images;
  const [active, setActive] = useState<number | null>(null);
  const nav = useCallback(
    (d: 1 | -1) => setActive((i) => (i === null ? i : (i + d + shown.length) % shown.length)),
    [shown.length]
  );
  const close = useCallback(() => setActive(null), []);

  const vars = { "--g-m": mobileColumns, "--g-t": tabletColumns, "--g-d": columns, gap } as CSSProperties;
  const canOpen = lightbox && !isEditing;

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8">
      {title && <h2 className="mb-6 text-center text-3xl font-bold text-gray-900">{title}</h2>}

      <div
        className={cn(
          layout === "grid"
            ? "grid grid-cols-[repeat(var(--g-m),minmax(0,1fr))] md:grid-cols-[repeat(var(--g-t),minmax(0,1fr))] lg:grid-cols-[repeat(var(--g-d),minmax(0,1fr))]"
            : "columns-[var(--g-m)] md:columns-[var(--g-t)] lg:columns-[var(--g-d)]"
        )}
        style={{ ...vars, columnGap: gap }}
      >
        {shown.map((img, i) => (
          <figure
            key={i}
            className={cn("group relative m-0 break-inside-avoid", layout === "masonry" && "inline-block w-full")}
            style={layout === "masonry" ? { marginBottom: gap } : undefined}
          >
            <button
              type="button"
              disabled={!canOpen}
              onClick={() => canOpen && setActive(i)}
              className={cn("relative block w-full overflow-hidden bg-gray-100", canOpen ? "cursor-zoom-in" : "cursor-default")}
              style={{ borderRadius: radius, aspectRatio: layout === "grid" ? ratio : undefined }}
              aria-label={img.alt || img.caption || `Image ${i + 1}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img.src}
                alt={altText(img.alt, img.caption)}
                loading="lazy"
                className={cn(
                  "block w-full transition-transform duration-500",
                  layout === "grid" && "h-full object-cover",
                  hoverZoom && "group-hover:scale-105"
                )}
              />
              {captions === "overlay" && img.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-4 pb-3 pt-10 text-left text-sm font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  {img.caption}
                </span>
              )}
              {canOpen && (
                <span className="absolute right-3 top-3 rounded-full bg-black/40 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <ZoomIn size={16} />
                </span>
              )}
            </button>
            {captions === "below" && img.caption && (
              <figcaption className="mt-2 text-sm" style={{ color: captionColor }}>
                {img.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {isEditing && !images.length && (
        <div
          className="grid grid-cols-[repeat(var(--g-d),minmax(0,1fr))]"
          style={{ "--g-d": Math.min(columns, 4), gap } as CSSProperties}
        >
          {Array.from({ length: Math.min(columns, 4) }, (_, i) => (
            <div
              key={i}
              className="flex items-center justify-center border-2 border-dashed border-gray-300 bg-gray-50 text-sm text-gray-400"
              style={{ borderRadius: radius, aspectRatio: ratio }}
            >
              {i === 0 ? "Add images in the Images list →" : ""}
            </div>
          ))}
        </div>
      )}

      {active !== null && shown[active] && <Lightbox images={shown} index={active} onClose={close} onNav={nav} />}
    </section>
  );
}

export const GalleryBlockConfig: ComponentConfig<GalleryProps> = {
  label: "Gallery",
  fields: {
    title: { type: "text", label: "Title (optional)", contentEditable: true },
    images: {
      type: "array",
      label: "Images",
      arrayFields: {
        src: imageField("Image"),
        alt: imageAltField(),
        caption: { type: "text", label: "Caption" },
      },
      defaultItemProps: { src: "", alt: "", caption: "" },
      getItemSummary: (item, i) => item?.caption || item?.alt || `Image ${(i ?? 0) + 1}`,
    },
    layout: segmentedField("Layout", [
      { label: "Grid", value: "grid" },
      { label: "Masonry", value: "masonry" },
    ]),
    columns: numberField("Columns — desktop", { min: 1, max: 6, presets: [2, 3, 4, 5] }),
    tabletColumns: numberField("Columns — tablet", { min: 1, max: 4, presets: [1, 2, 3] }),
    mobileColumns: numberField("Columns — mobile", { min: 1, max: 3, presets: [1, 2] }),
    gap: numberField("Spacing", { min: 0, max: 48, unit: "px", presets: [4, 8, 12, 16, 24] }),
    ratio: segmentedField("Image shape (grid)", [
      { label: "1:1", value: "1/1" },
      { label: "4:3", value: "4/3" },
      { label: "3:2", value: "3/2" },
      { label: "16:9", value: "16/9" },
      { label: "3:4", value: "3/4" },
    ]),
    radius: numberField("Corner radius", { min: 0, max: 32, unit: "px", presets: [0, 6, 12, 20] }),
    captions: segmentedField("Captions", [
      { label: "On hover", value: "overlay" },
      { label: "Below", value: "below" },
      { label: "Hidden", value: "none" },
    ]),
    captionColor: colorField("Caption color (below)"),
    hoverZoom: toggleField("Zoom on hover"),
    lightbox: toggleField("Open full-screen on click"),
  },
  defaultProps: {
    title: "",
    images: [],
    layout: "grid",
    columns: 3,
    tabletColumns: 2,
    mobileColumns: 1,
    gap: 16,
    ratio: "4/3",
    radius: 12,
    captions: "overlay",
    captionColor: "#334155",
    hoverZoom: true,
    lightbox: true,
  },
  render: ({ puck, ...props }) => <GalleryView {...(props as GalleryProps)} isEditing={puck?.isEditing} />,
};
