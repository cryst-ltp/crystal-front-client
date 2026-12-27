// Shared types + helpers for the discount blocks (DiscountsList, DiscountDetails)

export interface DiscountSite {
  id: number;
  name: string;
  slug: string;
  navigation_title?: string | null;
  address?: string | null;
  contact_phone?: string | null;
  image?: string | null;
  location_prefix_id?: number | null;
  active?: boolean;
  [key: string]: unknown;
}

/** A valet product/service attached to the discount (e.g. "Deluxe Mini Valet"). */
export interface DiscountProduct {
  id: number;
  name: string;
  description?: string | null;
  category?: string | null;
  image?: string | null;
  price?: string | number | null;
  default_price?: string | number | null;
  [key: string]: unknown;
}

export interface Discount {
  id: number;
  name: string;
  slug: string;
  code: string | null;
  type: string;
  from: string;
  to: string;
  value: string | null;
  percentage: string | number | null;
  active?: number | boolean;
  sites?: DiscountSite[];
  products?: DiscountProduct[];
}

/** `{ status, data: [...] }` → Discount[] (also tolerates a raw array). */
export function normalizeDiscountList(raw: unknown): Discount[] {
  if (Array.isArray(raw)) return raw as Discount[];
  const data = (raw as { data?: unknown } | undefined)?.data;
  if (Array.isArray(data)) return data as Discount[];
  return [];
}

/** `{ status, data: {...} }` → Discount | null */
export function normalizeDiscount(raw: unknown): Discount | null {
  const data = (raw as { data?: unknown } | undefined)?.data ?? raw;
  if (data && typeof data === "object" && !Array.isArray(data) && "id" in data) {
    return data as Discount;
  }
  return null;
}

export function isDiscountLive(d: Discount): boolean {
  if (d.active !== undefined && !Number(d.active)) return false;
  const now = Date.now();
  return now >= new Date(d.from).getTime() && now <= new Date(d.to).getTime();
}

export function getDiscountLabel(d: Discount): string {
  const pct = d.percentage != null ? Number(d.percentage) : 0;
  if (pct > 0) return `${pct % 1 === 0 ? pct : pct.toFixed(2)}% OFF`;
  const value = d.value != null ? parseFloat(d.value) : NaN;
  if (!Number.isNaN(value) && value > 0) {
    return `€${value % 1 === 0 ? value : value.toFixed(2)} OFF`;
  }
  return "Special Offer";
}

export function formatDiscountDate(date: string): string {
  return new Date(date).toLocaleDateString("en-IE", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Replace `{slug}` / `{id}` in a URL pattern, e.g. "/{slug}" → "/black-friday". */
export function buildDiscountUrl(pattern: string, d: Discount): string {
  return (pattern || "/{slug}")
    .replace(/\{slug\}/g, d.slug ?? String(d.id))
    .replace(/\{id\}/g, String(d.id));
}

interface SitesApiLocation {
  url_prefix?: string | null;
  sites?: { id: number; slug?: string }[];
}

/** Build a site-id → location url_prefix map from the `/sites` response. */
export function buildSitePrefixMap(raw: unknown): Map<number, string> {
  const map = new Map<number, string>();
  const locations =
    (raw as { data?: { locations?: SitesApiLocation[] } } | undefined)?.data?.locations ?? [];
  for (const loc of locations) {
    if (!loc.url_prefix) continue;
    for (const s of loc.sites ?? []) map.set(s.id, loc.url_prefix);
  }
  return map;
}

/** Site page URL: /{location url_prefix}/{site slug}. Falls back to /locations. */
export function buildSiteUrl(site: DiscountSite, prefixMap: Map<number, string>): string {
  const prefix = prefixMap.get(site.id);
  return prefix ? `/${prefix}/${site.slug}` : "/locations";
}

/** Product price as a number, or null if the API didn't send one. */
export function getProductPrice(p: DiscountProduct): number | null {
  const raw = p.price ?? p.default_price;
  const n = raw != null ? parseFloat(String(raw)) : NaN;
  return Number.isNaN(n) || n <= 0 ? null : n;
}

/** Apply the discount (percentage first, then fixed value) to a price. */
export function applyDiscount(price: number, d: Discount): number {
  const pct = d.percentage != null ? Number(d.percentage) : 0;
  if (pct > 0) return Math.max(0, price * (1 - pct / 100));
  const value = d.value != null ? parseFloat(d.value) : 0;
  return value > 0 ? Math.max(0, price - value) : price;
}

export function formatEuro(n: number): string {
  return `€${n % 1 === 0 ? n : n.toFixed(2)}`;
}

/** Strip HTML tags + entities for short plain-text excerpts. */
export function htmlToText(html?: string | null, max = 140): string {
  if (!html) return "";
  const text = html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&rsquo;|&lsquo;/g, "'")
    .replace(/&raquo;|&laquo;/g, "")
    .replace(/&[a-z]+;/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  return text.length > max ? `${text.slice(0, max).trimEnd()}…` : text;
}
