"use client";

import Link from "next/link";
import { ComponentConfig } from "@measured/puck";
import { CalendarDays, MapPin, Tag } from "lucide-react";
import { useGetDiscountsQuery } from "@/lib/redux/api/discountApi";
import { cn } from "@/lib/utils/helpers";
import { MediaPickerField } from "../shared/MediapickerField";
import { Countdown } from "./Countdown";
import {
  Discount,
  buildDiscountUrl,
  formatDiscountDate,
  getDiscountLabel,
  isDiscountLive,
  normalizeDiscountList,
} from "./utils";

export interface DiscountsListProps {
  title: string;
  subtitle: string;
  columns: "2" | "3" | "4";
  showOnlyActive: boolean;
  maxItems: number;
  showSites: boolean;
  showCountdown: boolean;
  showButton: boolean;
  ctaText: string;
  cardBgImage: string;
  overlayOpacity: number;
  linkPattern: string;
  emptyText: string;
}

const GRID_COLS: Record<DiscountsListProps["columns"], string> = {
  "2": "sm:grid-cols-2",
  "3": "sm:grid-cols-2 lg:grid-cols-3",
  "4": "sm:grid-cols-2 lg:grid-cols-4",
};

const yesNo = [
  { label: "Yes", value: true },
  { label: "No", value: false },
];

export const DiscountsListConfig: ComponentConfig<DiscountsListProps> = {
  label: "Discounts List",
  fields: {
    title: { type: "text", label: "Title", contentEditable: true },
    subtitle: { type: "textarea", label: "Subtitle", contentEditable: true },
    columns: {
      type: "select",
      label: "Columns",
      options: [
        { label: "2", value: "2" },
        { label: "3", value: "3" },
        { label: "4", value: "4" },
      ],
    },
    showOnlyActive: { type: "radio", label: "Only show running offers", options: yesNo },
    maxItems: { type: "number", label: "Max items (0 = all)", min: 0 },
    showSites: { type: "radio", label: "Show locations on card", options: yesNo },
    showCountdown: { type: "radio", label: "Show countdown", options: yesNo },
    showButton: { type: "radio", label: "Show button", options: yesNo },
    ctaText: { type: "text", label: "Button text" },
    cardBgImage: {
      type: "custom",
      label: "Card background image",
      render: ({ value, onChange }) => (
        <MediaPickerField value={value ?? ""} onChange={onChange} label="Card Background Image" />
      ),
    },
    overlayOpacity: { type: "number", label: "Image overlay darkness (0–100)", min: 0, max: 100 },
    linkPattern: { type: "text", label: "Card link ({slug} / {id})" },
    emptyText: { type: "text", label: "Empty message" },
  },
  defaultProps: {
    title: "Current Offers",
    subtitle: "Save on your next valet at selected Crystal Valet locations.",
    columns: "3",
    showOnlyActive: true,
    maxItems: 0,
    showSites: true,
    showCountdown: true,
    showButton: true,
    ctaText: "View Offer",
    cardBgImage: "",
    overlayOpacity: 55,
    linkPattern: "/{slug}",
    emptyText: "There are no offers running right now. Please check back soon.",
  },
  render: (props) => <DiscountsList {...props} />,
};

function DiscountCard({
  discount,
  showSites,
  showCountdown,
  showButton,
  ctaText,
  bgImage,
  overlayOpacity,
  href,
}: {
  discount: Discount;
  showSites: boolean;
  showCountdown: boolean;
  showButton: boolean;
  ctaText: string;
  bgImage: string;
  overlayOpacity: number;
  href: string;
}) {
  const sites = discount.sites ?? [];
  const siteNames = sites.map((s) => s.navigation_title || s.name);

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-xl">
      <div
        className={cn(
          "relative overflow-hidden px-6 py-7 text-white",
          !bgImage && "bg-linear-to-br from-blue-900 via-blue-800 to-blue-600"
        )}
      >
        {bgImage ? (
          <>
            <div
              className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-transform duration-500 group-hover:scale-105"
              style={{ backgroundImage: `url(${bgImage})` }}
            />
            <div
              className="pointer-events-none absolute inset-0 bg-black"
              style={{ opacity: Math.min(100, Math.max(0, overlayOpacity)) / 100 }}
            />
          </>
        ) : (
          <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-white/10" />
        )}
        <span className="relative inline-flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-xs font-bold uppercase tracking-wide">
          <Tag className="h-3.5 w-3.5" />
          {getDiscountLabel(discount)}
        </span>
        <h3 className="relative mt-4 text-2xl font-black capitalize leading-tight">
          {discount.name}
        </h3>
        {showCountdown && <Countdown from={discount.from} to={discount.to} className="mt-5" />}
      </div>

      <div className="flex flex-1 flex-col gap-4 p-6">
        <p className="flex items-center gap-2 text-sm text-gray-600">
          <CalendarDays className="h-4 w-4 shrink-0 text-blue-700" />
          {formatDiscountDate(discount.from)} – {formatDiscountDate(discount.to)}
        </p>

        {discount.code && (
          <p className="text-sm text-gray-700">
            Use code{" "}
            <span className="rounded border border-dashed border-blue-700 bg-blue-50 px-2 py-0.5 font-mono font-bold text-blue-900">
              {discount.code}
            </span>
          </p>
        )}

        {showSites && siteNames.length > 0 && (
          <div className="flex items-start gap-2 text-sm text-gray-600">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
            <span>
              {siteNames.slice(0, 3).join(", ")}
              {siteNames.length > 3 && ` +${siteNames.length - 3} more`}
            </span>
          </div>
        )}

        {showButton && (
        <Link
          href={href}
          className="mt-auto inline-flex items-center justify-center rounded-xl bg-blue-900 px-5 py-3 text-sm font-bold text-white no-underline transition-colors hover:bg-blue-800"
        >
          {ctaText}
          <span className="ml-1.5 transition-transform group-hover:translate-x-1">&#8594;</span>
        </Link>
        )}
      </div>
    </article>
  );
}

export function DiscountsList({
  title,
  subtitle,
  columns = "3",
  showOnlyActive = true,
  maxItems = 0,
  showSites = true,
  showCountdown = true,
  showButton = true,
  ctaText,
  cardBgImage = "",
  overlayOpacity = 55,
  linkPattern,
  emptyText,
}: DiscountsListProps) {
  const { data, isLoading, isError } = useGetDiscountsQuery({});

  let discounts = normalizeDiscountList(data);
  if (showOnlyActive) discounts = discounts.filter(isDiscountLive);
  if (maxItems > 0) discounts = discounts.slice(0, maxItems);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12">
      {(title || subtitle) && (
        <header className="mx-auto mb-10 max-w-2xl text-center">
          {title && <h2 className="text-3xl font-black text-gray-900 md:text-4xl">{title}</h2>}
          {subtitle && <p className="mt-3 text-gray-600">{subtitle}</p>}
        </header>
      )}

      {isLoading ? (
        <div className={cn("grid gap-6", GRID_COLS[columns])}>
          {Array.from({ length: Number(columns) }).map((_, i) => (
            <div key={i} className="h-72 animate-pulse rounded-2xl bg-gray-200" />
          ))}
        </div>
      ) : isError || discounts.length === 0 ? (
        <p className="rounded-2xl bg-gray-50 py-10 text-center text-gray-500">{emptyText}</p>
      ) : (
        <div className={cn("grid gap-6", GRID_COLS[columns])}>
          {discounts.map((d) => (
            <DiscountCard
              key={d.id}
              discount={d}
              showSites={showSites}
              showCountdown={showCountdown}
              showButton={showButton}
              ctaText={ctaText}
              bgImage={cardBgImage}
              overlayOpacity={overlayOpacity}
              href={buildDiscountUrl(linkPattern, d)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export default DiscountsList;
