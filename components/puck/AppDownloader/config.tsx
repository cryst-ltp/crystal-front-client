/**
 * App Downloader Puck Component
 * Two-column section: heading, paragraph, Android + iOS download buttons,
 * with a feature image beside it.
 */

"use client";

import type { CSSProperties, ReactNode } from "react";
import { ComponentConfig } from "@measured/puck";
import { FaApple, FaGooglePlay } from "react-icons/fa";
import { Check } from "lucide-react";
import { MediaPickerField } from "../shared/MediapickerField";
import { RichTextEditor } from "../DefaultSite/config";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
export interface AppDownloaderProps {
  eyebrow?: string;
  heading: string;
  headingLevel?: "h1" | "h2" | "h3";
  paragraph: string;
  features?: { text: string }[];

  showAndroid?: boolean;
  androidUrl: string;
  androidTopLabel?: string;
  androidLabel?: string;

  showIos?: boolean;
  iosUrl: string;
  iosTopLabel?: string;
  iosLabel?: string;

  openInNewTab?: boolean;

  imageSrc: string;
  imageAlt: string;
  imagePosition?: "left" | "right";
  imageStyle?: "framed" | "plain";
  imageMaxWidth?: number;
  imageRatio?: "auto" | "1/1" | "4/3" | "3/2" | "16/9" | "3/4" | "9/16" | "custom";
  imageHeight?: number;
  imageFit?: "cover" | "contain";
  imageAlign?: "start" | "center" | "end";
  imageRadius?: number;

  theme?: "dark" | "light";
}

const clamp = (n: unknown, min: number, max: number, fallback: number) => {
  const v = typeof n === "number" ? n : Number(n);
  return Number.isFinite(v) && v > 0 ? Math.min(Math.max(v, min), max) : fallback;
};

const isEmptyHtml = (html?: string) =>
  !html || html.replace(/<[^>]*>/g, "").trim() === "";

type StoreButtonProps = {
  href: string;
  icon: ReactNode;
  top: string;
  label: string;
  newTab: boolean;
  dark: boolean;
};

function StoreButton({ href, icon, top, label, newTab, dark }: StoreButtonProps) {
  return (
    <a
      href={href || "#"}
      target={newTab ? "_blank" : undefined}
      rel={newTab ? "noopener noreferrer" : undefined}
      aria-label={`${top} ${label}`}
      className={[
        "group relative inline-flex min-w-0 flex-1 sm:flex-none items-center justify-center sm:justify-start gap-2 sm:gap-3 rounded-xl sm:rounded-2xl px-3 py-2.5 sm:px-5 sm:py-3 max-w-[220px] sm:max-w-none sm:min-w-[200px]",
        "transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
        dark
          ? "bg-white text-slate-900 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] hover:shadow-[0_18px_40px_-12px_rgba(0,0,0,0.6)] focus-visible:ring-white focus-visible:ring-offset-[#0A4DA2]"
          : "bg-slate-950 text-white shadow-[0_10px_30px_-10px_rgba(15,23,42,0.6)] hover:shadow-[0_18px_40px_-12px_rgba(15,23,42,0.7)] focus-visible:ring-slate-900",
      ].join(" ")}
    >
      <span className="text-[22px] sm:text-[28px] leading-none shrink-0 transition-transform duration-300 group-hover:scale-110">
        {icon}
      </span>
      <span className="flex min-w-0 flex-col text-left leading-tight">
        <span className={`truncate text-[9px] sm:text-[11px] uppercase tracking-wide sm:tracking-wider ${dark ? "text-slate-500" : "text-white/70"}`}>
          {top}
        </span>
        <span className="truncate text-sm sm:text-lg font-semibold">{label}</span>
      </span>
    </a>
  );
}

export const AppDownloaderConfig: ComponentConfig<AppDownloaderProps> = {
  label: "App Downloader",
  fields: {
    // ── Content ────────────────────────────────────────────────────
    eyebrow: { type: "text", label: "Small label above heading" },
    heading: { type: "text", label: "Heading" },
    headingLevel: {
      type: "select",
      label: "Heading tag",
      options: [
        { label: "H1", value: "h1" },
        { label: "H2", value: "h2" },
        { label: "H3", value: "h3" },
      ],
    },
    paragraph: {
      type: "custom",
      label: "Paragraph",
      render: ({ value, onChange }) => (
        <RichTextEditor
          value={value ?? ""}
          onChange={onChange}
          fontSize={"16px"}
          lineHeight={"1.6"}
          textColor={"#1e293b"}
          headingLevel={"p"}
          alignment={"left"}
        />
      ),
    },
    features: {
      type: "array",
      label: "Feature points (optional)",
      arrayFields: { text: { type: "text" } },
      defaultItemProps: { text: "Feature" },
      getItemSummary: (item) => item.text || "Feature",
    },

    // ── Android button ─────────────────────────────────────────────
    showAndroid: {
      type: "radio",
      label: "Android button",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
    androidUrl: { type: "text", label: "Android download link (Google Play URL)" },
    androidTopLabel: { type: "text", label: "Android small text" },
    androidLabel: { type: "text", label: "Android main text" },

    // ── iOS button ─────────────────────────────────────────────────
    showIos: {
      type: "radio",
      label: "iOS button",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
    iosUrl: { type: "text", label: "iOS download link (App Store URL)" },
    iosTopLabel: { type: "text", label: "iOS small text" },
    iosLabel: { type: "text", label: "iOS main text" },

    openInNewTab: {
      type: "radio",
      label: "Open links in new tab",
      options: [
        { label: "Yes", value: true },
        { label: "No", value: false },
      ],
    },

    // ── Image ──────────────────────────────────────────────────────
    imageSrc: {
      type: "custom",
      label: "Image",
      render: ({ value, onChange }) => (
        <MediaPickerField value={value} onChange={onChange} label="Image" />
      ),
    },
    imageAlt: imageAltField(),
    imagePosition: {
      type: "radio",
      label: "Image position",
      options: [
        { label: "Left", value: "left" },
        { label: "Right", value: "right" },
      ],
    },
    imageStyle: {
      type: "radio",
      label: "Image style",
      options: [
        { label: "Framed card", value: "framed" },
        { label: "Plain — no background / shadow", value: "plain" },
      ],
      // Note: PNG / SVG images are always rendered plain (transparent, no bg or shadow).
    },
    imageMaxWidth: {
      type: "number",
      label: "Image max width (px)",
      min: 120,
      max: 1200,
      step: 10,
    },
    imageRatio: {
      type: "select",
      label: "Image size / ratio",
      options: [
        { label: "Auto (original image size)", value: "auto" },
        { label: "Square 1:1", value: "1/1" },
        { label: "Landscape 4:3", value: "4/3" },
        { label: "Landscape 3:2", value: "3/2" },
        { label: "Wide 16:9", value: "16/9" },
        { label: "Portrait 3:4", value: "3/4" },
        { label: "Phone 9:16", value: "9/16" },
        { label: "Custom height", value: "custom" },
      ],
    },
    imageHeight: {
      type: "number",
      label: "Custom height (px) — used when ratio is “Custom height”",
      min: 100,
      max: 1200,
      step: 10,
    },
    imageFit: {
      type: "radio",
      label: "Image fit",
      options: [
        { label: "Fill (crop)", value: "cover" },
        { label: "Fit (no crop)", value: "contain" },
      ],
    },
    imageAlign: {
      type: "radio",
      label: "Image alignment",
      options: [
        { label: "Start", value: "start" },
        { label: "Center", value: "center" },
        { label: "End", value: "end" },
      ],
    },
    imageRadius: {
      type: "number",
      label: "Corner radius (px)",
      min: 0,
      max: 80,
      step: 2,
    },

    // ── Appearance ─────────────────────────────────────────────────
    theme: {
      type: "radio",
      label: "Theme",
      options: [
        { label: "Brand (dark blue)", value: "dark" },
        { label: "Light", value: "light" },
      ],
    },
  },

  defaultProps: {
    eyebrow: "Crystal Valet App",
    heading: "Book your next valet in a few taps",
    headingLevel: "h2",
    paragraph:
      "<p>Find your nearest Crystal Valet location, choose a package and manage your bookings from your phone. Download the app for Android or iOS.</p>",
    features: [
      { text: "Find nearby locations" },
      { text: "Book and manage appointments" },
      { text: "View packages and prices" },
    ],
    showAndroid: true,
    androidUrl: "#",
    androidTopLabel: "Get it on",
    androidLabel: "Google Play",
    showIos: true,
    iosUrl: "#",
    iosTopLabel: "Download on the",
    iosLabel: "App Store",
    openInNewTab: true,
    imageSrc: "/images/car_01.png",
    imageAlt: "Crystal Valet mobile app",
    imagePosition: "right",
    imageStyle: "framed",
    imageMaxWidth: 560,
    imageRatio: "4/3",
    imageHeight: 420,
    imageFit: "cover",
    imageAlign: "center",
    imageRadius: 24,
    theme: "dark",
  },

  render: ({
    eyebrow,
    heading,
    headingLevel = "h2",
    paragraph,
    features = [],
    showAndroid = true,
    androidUrl,
    androidTopLabel = "Get it on",
    androidLabel = "Google Play",
    showIos = true,
    iosUrl,
    iosTopLabel = "Download on the",
    iosLabel = "App Store",
    openInNewTab = true,
    imageSrc,
    imageAlt,
    imagePosition = "right",
    imageStyle = "framed",
    imageMaxWidth,
    imageRatio = "4/3",
    imageHeight,
    imageFit = "cover",
    imageAlign = "center",
    imageRadius,
    theme = "dark",
  }) => {
    const dark = theme === "dark";
    const Heading = headingLevel;
    const imageFirst = imagePosition === "left";

    // ── Dynamic image sizing ──
    // Transparent formats (PNG / SVG) never get a background, frame or shadow.
    const isTransparentImg = /\.(png|svg)(\?.*|#.*)?$/i.test(imageSrc ?? "");
    const plain = imageStyle === "plain" || isTransparentImg;
    const maxW = clamp(imageMaxWidth, 120, 1200, plain ? 448 : 576);
    const radius = Math.min(Math.max(Number(imageRadius ?? 24) || 0, 0), 80);
    const isAuto = imageRatio === "auto";
    const isCustom = imageRatio === "custom";
    const customH = clamp(imageHeight, 100, 1200, 420);
    const alignClass =
      "justify-center " +
      (imageAlign === "start" ? "lg:justify-start" : imageAlign === "end" ? "lg:justify-end" : "lg:justify-center");
    // Box that holds the image: fixed ratio, fixed height, or natural size
    const boxStyle: CSSProperties = isAuto
      ? {}
      : isCustom
        ? { height: customH }
        : { aspectRatio: imageRatio };
    const imgClass = isAuto
      ? "block w-full h-auto"
      : `absolute inset-0 h-full w-full ${imageFit === "contain" ? "object-contain" : "object-cover"}`;

    return (
      <section className="px-4 py-8 sm:py-16">
        <div
          className={[
            "relative max-w-7xl mx-auto overflow-hidden rounded-3xl sm:rounded-[2rem]",
            dark
              ? "bg-gradient-to-br from-[#0A4DA2] via-[#0D3F8C] to-[#071F4D] text-white"
              : "bg-gradient-to-br from-slate-50 via-white to-blue-50 text-slate-900 ring-1 ring-slate-200",
          ].join(" ")}
        >
          {/* Decorative background */}
          <div aria-hidden className="pointer-events-none absolute inset-0">
            <div
              className={`absolute -top-32 -left-24 h-80 w-80 rounded-full blur-3xl ${dark ? "bg-sky-400/25" : "bg-blue-200/60"}`}
            />
            <div
              className={`absolute -bottom-40 -right-20 h-96 w-96 rounded-full blur-3xl ${dark ? "bg-indigo-400/25" : "bg-sky-100"}`}
            />
            <div
              className={`absolute inset-0 ${dark ? "opacity-[0.07]" : "opacity-[0.35]"}`}
              style={{
                backgroundImage: `radial-gradient(${dark ? "#fff" : "#cbd5e1"} 1px, transparent 1px)`,
                backgroundSize: "22px 22px",
              }}
            />
          </div>

          <div className="relative grid items-center gap-8 sm:gap-10 lg:gap-16 lg:grid-cols-2 p-5 sm:p-10 lg:p-16">
            {/* ── Text column ─────────────────────────────────────── */}
            <div className={`order-2 text-center lg:text-left ${imageFirst ? "lg:order-2" : "lg:order-1"}`}>
              {eyebrow && (
                <span
                  className={[
                    "inline-flex items-center gap-2 rounded-full px-3 py-1 sm:px-4 sm:py-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-[0.15em] mb-4 sm:mb-5",
                    dark
                      ? "bg-white/10 text-sky-100 ring-1 ring-white/20 backdrop-blur"
                      : "bg-blue-50 text-[#0A4DA2] ring-1 ring-blue-100",
                  ].join(" ")}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${dark ? "bg-sky-300" : "bg-[#0A4DA2]"}`} />
                  {eyebrow}
                </span>
              )}

              {heading && (
                <Heading className="text-[26px] sm:text-4xl lg:text-5xl font-bold leading-[1.15] tracking-tight mb-3 sm:mb-5">
                  {heading}
                </Heading>
              )}

              {!isEmptyHtml(paragraph) && (
                <div
                  className={`text-[15px] sm:text-lg leading-relaxed max-w-xl mx-auto lg:mx-0 [&_p]:mb-3 [&_a]:underline ${dark ? "text-blue-100/90" : "text-slate-600"}`}
                  dangerouslySetInnerHTML={{ __html: paragraph }}
                />
              )}

              {features.length > 0 && (
                <ul className="mt-5 sm:mt-6 inline-grid lg:grid gap-2.5 sm:gap-3 sm:grid-cols-2 max-w-xl text-left">
                  {features.map((f, i) =>
                    f.text ? (
                      <li key={i} className="flex items-center gap-3 text-sm sm:text-base">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${dark ? "bg-white/15 text-white" : "bg-[#0A4DA2] text-white"}`}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                        <span className={dark ? "text-white/90" : "text-slate-700"}>{f.text}</span>
                      </li>
                    ) : null
                  )}
                </ul>
              )}

              {(showAndroid || showIos) && (
                <div className="mt-6 sm:mt-8 flex flex-wrap justify-center lg:justify-start gap-3 sm:gap-4">
                  {showAndroid && (
                    <StoreButton
                      href={androidUrl}
                      icon={<FaGooglePlay />}
                      top={androidTopLabel}
                      label={androidLabel}
                      newTab={openInNewTab}
                      dark={dark}
                    />
                  )}
                  {showIos && (
                    <StoreButton
                      href={iosUrl}
                      icon={<FaApple />}
                      top={iosTopLabel}
                      label={iosLabel}
                      newTab={openInNewTab}
                      dark={dark}
                    />
                  )}
                </div>
              )}
            </div>

            {/* ── Image column ────────────────────────────────────── */}
            <div className={`order-1 ${imageFirst ? "lg:order-1" : "lg:order-2"}`}>
              {imageSrc && (
                <div className={`flex ${alignClass}`}>
                  {plain ? (
                    // Plain: transparent — no background, glow, ring or shadow
                    <div className="relative w-full bg-transparent" style={{ maxWidth: maxW, ...boxStyle }}>
                      <img
                        src={imageSrc}
                        alt={altText(imageAlt)}
                        className={`${imgClass} ${isAuto ? "" : "object-contain"} bg-transparent`}
                      />
                    </div>
                  ) : (
                    <div className="relative w-full" style={{ maxWidth: maxW }}>
                      <div
                        aria-hidden
                        className={`absolute -inset-3 rotate-2 ${dark ? "bg-white/10 ring-1 ring-white/15" : "bg-blue-100/70"}`}
                        style={{ borderRadius: radius + 4 }}
                      />
                      <div
                        className={`relative w-full overflow-hidden shadow-2xl ring-1 ring-black/5 ${imageFit === "contain" && !isAuto ? (dark ? "bg-white/5" : "bg-white") : ""}`}
                        style={{ ...boxStyle, borderRadius: radius }}
                      >
                        <img
                          src={imageSrc}
                          alt={altText(imageAlt)}
                          className={`${imgClass} transition-transform duration-700 hover:scale-105`}
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    );
  },
};

export default AppDownloaderConfig;
