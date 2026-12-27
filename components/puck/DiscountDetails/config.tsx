"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ComponentConfig } from "@measured/puck";
import { CalendarDays, MapPin, Phone, Sparkles, Tag } from "lucide-react";
import { useGetDiscountBySlugQuery, useGetDiscountsQuery } from "@/lib/redux/api/discountApi";
import { useGetSitesQuery } from "@/lib/redux/api/sitesApi";
import {
  Discount,
  DiscountProduct,
  DiscountSite,
  applyDiscount,
  buildSitePrefixMap,
  buildSiteUrl,
  formatDiscountDate,
  formatEuro,
  getProductPrice,
  getDiscountLabel,
  htmlToText,
  isDiscountLive,
  normalizeDiscount,
  normalizeDiscountList,
} from "../DiscountsList/utils";

import { altText } from "@/components/puck/shared/imageAlt";
export interface DiscountDetailsProps {
  discountSlug: string;
  showHeader: boolean;
  locationsTitle: string;
  productsTitle: string;
  showLocations: boolean;
  showProducts: boolean;
  showBookButton: boolean;
  bookText: string;
}

const yesNo = [
  { label: "Yes", value: true },
  { label: "No", value: false },
];

/** Editor dropdown listing every discount from the API. */
function DiscountSelectField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const { data, isLoading } = useGetDiscountsQuery({});
  const discounts = normalizeDiscountList(data);

  return (
    <label className="flex flex-col gap-1.5 text-sm">
      <span className="font-medium">Discount</span>
      <select
        className="rounded-md border border-gray-300 px-2 py-1.5"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        disabled={isLoading}
      >
        <option value="">— From page URL (/{"{slug}"}) —</option>
        {discounts.map((d) => (
          <option key={d.id} value={d.slug}>
            {d.name} ({d.slug})
          </option>
        ))}
      </select>
      <span className="text-xs text-gray-500">
        Leave on &ldquo;From page URL&rdquo; to show the discount matching the current page slug.
      </span>
    </label>
  );
}

export const DiscountDetailsConfig: ComponentConfig<DiscountDetailsProps> = {
  label: "Discount Locations and Products",
  fields: {
    discountSlug: {
      type: "custom",
      label: "Discount",
      render: ({ value, onChange }) => <DiscountSelectField value={value} onChange={onChange} />,
    },
    showHeader: { type: "radio", label: "Show offer header", options: yesNo },
    showProducts: { type: "radio", label: "Show products", options: yesNo },
    productsTitle: { type: "text", label: "Products title", contentEditable: true },
    showLocations: { type: "radio", label: "Show locations", options: yesNo },
    locationsTitle: { type: "text", label: "Locations title", contentEditable: true },
    showBookButton: { type: "radio", label: "Show location button", options: yesNo },
    bookText: { type: "text", label: "Location button text" },
  },
  defaultProps: {
    discountSlug: "",
    showHeader: true,
    showLocations: true,
    locationsTitle: "Participating Locations",
    showProducts: true,
    productsTitle: "Included Services",
    showBookButton: true,
    bookText: "View & Book",
  },
  render: (props) => <DiscountDetails {...props} />,
};

// ─── Sections ────────────────────────────────────────────────────────────────

function OfferHeader({ discount }: { discount: Discount }) {
  const live = isDiscountLive(discount);
  return (
    <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-slate-900 via-blue-950 to-blue-800 px-6 py-10 text-white md:px-10">
      <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5" />
      <div className="relative flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-4 py-1.5 text-sm font-bold uppercase">
            <Tag className="h-4 w-4" />
            {getDiscountLabel(discount)}
          </span>
          <h2 className="mt-4 text-3xl font-black capitalize md:text-5xl">{discount.name}</h2>
          <p className="mt-3 flex items-center gap-2 text-white/80">
            <CalendarDays className="h-4 w-4" />
            {formatDiscountDate(discount.from)} – {formatDiscountDate(discount.to)}
          </p>
        </div>
        <div className="flex flex-col items-start gap-2 md:items-end">
          <span
            className={
              live
                ? "rounded-full bg-emerald-500/20 px-3 py-1 text-sm font-semibold text-emerald-300"
                : "rounded-full bg-white/10 px-3 py-1 text-sm font-semibold text-white/70"
            }
          >
            {live ? "Offer running now" : "Offer not currently active"}
          </span>
          {discount.code && (
            <span className="rounded-lg border border-dashed border-white/50 px-3 py-1.5 font-mono font-bold">
              Code: {discount.code}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

function LocationCard({
  site,
  prefixMap,
  showBookButton,
  bookText,
}: {
  site: DiscountSite;
  prefixMap: Map<number, string>;
  showBookButton: boolean;
  bookText: string;
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
      {site.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={site.image} alt={altText(site.name)} className="h-40 w-full object-cover" />
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <h4 className="text-lg font-bold text-gray-900">{site.navigation_title || site.name}</h4>
        {site.address && (
          <p className="flex items-start gap-2 text-sm text-gray-600">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-700" />
            {site.address}
          </p>
        )}
        {site.contact_phone && (
          <a
            href={`tel:${site.contact_phone.replace(/\s|\(|\)/g, "")}`}
            className="flex items-center gap-2 text-sm text-gray-600 no-underline hover:text-blue-800"
          >
            <Phone className="h-4 w-4 shrink-0 text-blue-700" />
            {site.contact_phone}
          </a>
        )}
        {showBookButton && (
        <Link
          href={buildSiteUrl(site, prefixMap)}
          className="mt-auto inline-flex items-center justify-center rounded-xl bg-blue-900 px-4 py-2.5 text-sm font-bold text-white no-underline transition-colors hover:bg-blue-800"
        >
          {bookText} &#8594;
        </Link>
        )}
      </div>
    </article>
  );
}

function ProductCard({ product, discount }: { product: DiscountProduct; discount: Discount }) {
  const excerpt = htmlToText(product.description, 160);
  const price = getProductPrice(product);
  const discounted = price != null ? applyDiscount(price, discount) : null;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-lg">
      <div className="relative">
        {product.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={product.image} alt={altText(product.name)} className="h-40 w-full object-cover" />
        ) : (
          <div className="flex h-28 items-center justify-center bg-linear-to-br from-blue-50 to-blue-100">
            <Sparkles className="h-10 w-10 text-blue-700" />
          </div>
        )}
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-xs font-bold uppercase text-white">
          <Tag className="h-3 w-3" />
          {getDiscountLabel(discount)}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-5">
        {product.category && (
          <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">
            {product.category}
          </span>
        )}
        <h4 className="text-lg font-bold text-gray-900">{product.name}</h4>
        {excerpt && <p className="text-sm text-gray-600">{excerpt}</p>}
        {price != null && discounted != null && (
          <p className="mt-auto pt-2 text-lg font-black text-gray-900">
            {discounted < price && (
              <span className="mr-2 text-sm font-medium text-gray-400 line-through">
                {formatEuro(price)}
              </span>
            )}
            {formatEuro(discounted)}
          </p>
        )}
      </div>
    </article>
  );
}

// ─── Main ────────────────────────────────────────────────────────────────────

export function DiscountDetails({
  discountSlug,
  showHeader = true,
  showLocations = true,
  locationsTitle,
  showProducts = true,
  productsTitle,
  showBookButton = true,
  bookText,
}: DiscountDetailsProps) {
  const params = useParams();
  const slug = discountSlug || (params?.slug as string | undefined) || "";

  const { data, isLoading, isError } = useGetDiscountBySlugQuery(slug, { skip: !slug });
  const discount = normalizeDiscount(data);
  // Site → location url_prefix, for "/{url_prefix}/{site slug}" links
  const { data: sitesData } = useGetSitesQuery(null, { skip: !showLocations || !showBookButton });
  const prefixMap = buildSitePrefixMap(sitesData);

  if (!slug) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10">
        <p className="rounded-2xl bg-gray-50 py-10 text-center text-gray-500">
          Select a discount in the block settings.
        </p>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section className="mx-auto max-w-7xl space-y-6 px-4 py-10">
        <div className="h-48 animate-pulse rounded-3xl bg-gray-200" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-2xl bg-gray-200" />
          ))}
        </div>
      </section>
    );
  }

  if (isError || !discount) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10">
        <p className="rounded-2xl bg-gray-50 py-10 text-center text-gray-500">
          This offer could not be found.
        </p>
      </section>
    );
  }

  const sites = discount.sites ?? [];
  const products = discount.products ?? [];

  return (
    <section className="mx-auto max-w-7xl space-y-12 px-4 py-10">
      {showHeader && <OfferHeader discount={discount} />}

      {showProducts && products.length > 0 && (
        <div>
          <h3 className="mb-6 text-2xl font-black text-gray-900 md:text-3xl">{productsTitle}</h3>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <ProductCard key={p.id} product={p} discount={discount} />
            ))}
          </div>
        </div>
      )}

      {showLocations && sites.length > 0 && (
        <div>
          <h3 className="mb-6 text-2xl font-black text-gray-900 md:text-3xl">{locationsTitle}</h3>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {sites.map((site) => (
              <LocationCard
                key={site.id}
                site={site}
                prefixMap={prefixMap}
                showBookButton={showBookButton}
                bookText={bookText}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

export default DiscountDetails;
