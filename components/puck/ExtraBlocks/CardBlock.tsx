/**
 * Card Block — a card with an image OR an icon, title, text and optional button.
 * Put several cards inside Row → Column blocks to build a grid.
 */

"use client";

import type { ComponentConfig } from "@measured/puck";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils/helpers";
import {
  alignField,
  colorField,
  imageField,
  numberField,
  segmentedField,
  toggleField,
} from "@/components/puck/editor/fields";
import { DynamicIcon, iconField } from "@/components/puck/editor/icons";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
export type CardProps = {
  mediaType: "image" | "icon" | "none";
  image?: string;
  imageAlt?: string;
  imageRatio?: "16/9" | "4/3" | "1/1" | "3/4" | "auto";
  imagePosition?: "top" | "left";
  icon?: string;
  iconStyle?: "circle" | "rounded" | "plain";
  iconSize?: number;
  iconColor?: string;
  iconBackground?: string;
  badge?: string;
  title: string;
  text?: string;
  buttonText?: string;
  buttonUrl?: string;
  buttonStyle?: "button" | "link";
  linkWholeCard?: boolean;
  alignment?: "left" | "center" | "right";
  background?: string;
  titleColor?: string;
  textColor?: string;
  accentColor?: string;
  borderColor?: string;
  radius?: number;
  padding?: number;
  shadow?: "none" | "sm" | "md" | "lg";
  hoverEffect?: "lift" | "zoom" | "none";
  equalHeight?: boolean;
};

const SHADOW = {
  none: "",
  sm: "shadow-sm",
  md: "shadow-md",
  lg: "shadow-xl shadow-slate-900/10",
} as const;

function CardView(p: CardProps & { isEditing?: boolean }) {
  const {
    mediaType = "icon",
    image,
    imageAlt,
    imageRatio = "16/9",
    imagePosition = "top",
    icon = "Sparkles",
    iconStyle = "circle",
    iconSize = 28,
    iconColor = "#0D32A3",
    iconBackground = "#EEF2FF",
    badge,
    title,
    text,
    buttonText,
    buttonUrl,
    buttonStyle = "link",
    linkWholeCard = false,
    alignment = "left",
    background = "#FFFFFF",
    titleColor = "#0F172A",
    textColor = "#475569",
    accentColor = "#0D32A3",
    borderColor = "#E5E7EB",
    radius = 16,
    padding = 24,
    shadow = "sm",
    hoverEffect = "lift",
    equalHeight = true,
    isEditing,
  } = p;

  const horizontal = mediaType === "image" && imagePosition === "left";
  const justify = alignment === "center" ? "center" : alignment === "right" ? "flex-end" : "flex-start";
  const Wrapper = linkWholeCard && buttonUrl && !isEditing ? "a" : "div";

  return (
    <Wrapper
      {...(Wrapper === "a" ? { href: buttonUrl } : {})}
      className={cn(
        "group relative flex overflow-hidden border transition-all duration-300",
        horizontal ? "flex-col sm:flex-row" : "flex-col",
        equalHeight && "h-full",
        SHADOW[shadow],
        hoverEffect === "lift" && "hover:-translate-y-1 hover:shadow-xl"
      )}
      style={{ background, borderColor, borderRadius: radius, textAlign: alignment }}
    >
      {badge && (
        <span
          className="absolute left-3 top-3 z-10 rounded-full px-3 py-1 text-xs font-bold text-white shadow"
          style={{ background: accentColor }}
        >
          {badge}
        </span>
      )}

      {mediaType === "image" && (
        <div
          className={cn("relative shrink-0 overflow-hidden bg-gray-100", horizontal && "sm:w-2/5")}
          style={{ aspectRatio: imageRatio === "auto" ? undefined : imageRatio }}
        >
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={altText(imageAlt, title)}
              loading="lazy"
              className={cn(
                "h-full w-full object-cover transition-transform duration-500",
                hoverEffect === "zoom" && "group-hover:scale-105"
              )}
            />
          ) : (
            <div className="flex h-full min-h-40 w-full items-center justify-center text-sm text-gray-400">
              Choose an image
            </div>
          )}
        </div>
      )}

      <div className="flex flex-1 flex-col" style={{ padding }}>
        {mediaType === "icon" && (
          <div className="mb-4 flex" style={{ justifyContent: justify }}>
            <span
              className={cn(
                "inline-flex items-center justify-center transition-transform duration-300",
                hoverEffect !== "none" && "group-hover:scale-110",
                iconStyle === "circle" && "rounded-full",
                iconStyle === "rounded" && "rounded-2xl"
              )}
              style={{
                width: iconStyle === "plain" ? undefined : iconSize * 2.1,
                height: iconStyle === "plain" ? undefined : iconSize * 2.1,
                background: iconStyle === "plain" ? undefined : iconBackground,
                color: iconColor,
              }}
            >
              <DynamicIcon name={icon} size={iconSize} />
            </span>
          </div>
        )}

        {title && (
          <h3 className="text-xl font-bold leading-snug" style={{ color: titleColor }}>
            {title}
          </h3>
        )}
        {text && (
          <p className="mt-2 whitespace-pre-line leading-relaxed" style={{ color: textColor }}>
            {text}
          </p>
        )}

        {buttonText && (
          <div className="mt-auto flex pt-5" style={{ justifyContent: justify }}>
            {buttonStyle === "button" ? (
              <a
                href={Wrapper === "a" ? undefined : buttonUrl || "#"}
                className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110"
                style={{ background: accentColor }}
              >
                {buttonText}
              </a>
            ) : (
              <a
                href={Wrapper === "a" ? undefined : buttonUrl || "#"}
                className="inline-flex items-center gap-1.5 text-sm font-semibold"
                style={{ color: accentColor }}
              >
                {buttonText}
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-1" />
              </a>
            )}
          </div>
        )}
      </div>
    </Wrapper>
  );
}

export const CardBlockConfig: ComponentConfig<CardProps> = {
  label: "Card",
  fields: {
    mediaType: segmentedField("Show", [
      { label: "Icon", value: "icon" },
      { label: "Image", value: "image" },
      { label: "None", value: "none" },
    ]),
    image: imageField("Image"),
    imageAlt: imageAltField(),
    imageRatio: segmentedField("Image shape", [
      { label: "16:9", value: "16/9" },
      { label: "4:3", value: "4/3" },
      { label: "1:1", value: "1/1" },
      { label: "3:4", value: "3/4" },
      { label: "Auto", value: "auto" },
    ]),
    imagePosition: segmentedField("Image position", [
      { label: "Top", value: "top" },
      { label: "Left", value: "left" },
    ]),
    icon: iconField("Icon"),
    iconStyle: segmentedField("Icon style", [
      { label: "Circle", value: "circle" },
      { label: "Rounded", value: "rounded" },
      { label: "Plain", value: "plain" },
    ]),
    iconSize: numberField("Icon size", { min: 16, max: 64, unit: "px", presets: [20, 24, 28, 32, 40] }),
    iconColor: colorField("Icon color"),
    iconBackground: colorField("Icon background"),
    badge: { type: "text", label: "Badge (optional)", placeholder: "e.g. Popular" },
    title: { type: "text", label: "Title", contentEditable: true },
    text: { type: "textarea", label: "Text", contentEditable: true },
    buttonText: { type: "text", label: "Button / link text" },
    buttonUrl: { type: "text", label: "Button / link URL" },
    buttonStyle: segmentedField("Button style", [
      { label: "Text link", value: "link" },
      { label: "Button", value: "button" },
    ]),
    linkWholeCard: toggleField("Make the whole card clickable"),
    alignment: alignField("Alignment"),
    background: colorField("Card background"),
    titleColor: colorField("Title color"),
    textColor: colorField("Text color"),
    accentColor: colorField("Accent color"),
    borderColor: colorField("Border color"),
    radius: numberField("Corner radius", { min: 0, max: 40, unit: "px", presets: [0, 8, 12, 16, 24] }),
    padding: numberField("Inner padding", { min: 8, max: 64, unit: "px", presets: [16, 20, 24, 32, 40] }),
    shadow: segmentedField("Shadow", [
      { label: "None", value: "none" },
      { label: "S", value: "sm" },
      { label: "M", value: "md" },
      { label: "L", value: "lg" },
    ]),
    hoverEffect: segmentedField("Hover effect", [
      { label: "Lift", value: "lift" },
      { label: "Zoom", value: "zoom" },
      { label: "None", value: "none" },
    ]),
    equalHeight: toggleField("Stretch to equal height"),
  },
  defaultProps: {
    mediaType: "icon",
    image: "",
    imageRatio: "16/9",
    imagePosition: "top",
    icon: "Sparkles",
    iconStyle: "circle",
    iconSize: 28,
    iconColor: "#0D32A3",
    iconBackground: "#EEF2FF",
    badge: "",
    title: "Premium hand wash",
    text: "Gentle two-bucket wash, pH-neutral snow foam and a streak-free dry.",
    buttonText: "Learn more",
    buttonUrl: "#",
    buttonStyle: "link",
    linkWholeCard: false,
    alignment: "left",
    background: "#FFFFFF",
    titleColor: "#0F172A",
    textColor: "#475569",
    accentColor: "#0D32A3",
    borderColor: "#E5E7EB",
    radius: 16,
    padding: 24,
    shadow: "sm",
    hoverEffect: "lift",
    equalHeight: true,
  },
  // Only show the settings that matter for the chosen media type
  resolveFields: (data, { fields }) => {
    const f = { ...fields } as Record<string, unknown>;
    const m = data.props.mediaType;
    if (m !== "image") ["image", "imageAlt", "imageRatio", "imagePosition"].forEach((k) => delete f[k]);
    if (m !== "icon") ["icon", "iconStyle", "iconSize", "iconColor", "iconBackground"].forEach((k) => delete f[k]);
    return f as typeof fields;
  },
  render: ({ puck, ...props }) => <CardView {...(props as CardProps)} isEditing={puck?.isEditing} />,
};
