/**
 * GA4 ecommerce for Crystal Valet.
 *
 * The "products" are valet services booked at a site, and gift vouchers.
 * Funnel: view_item_list → select_item → begin_checkout → add_payment_info → purchase.
 * There is no cart, so add_to_cart / remove_from_cart / view_cart are not used.
 *
 * item_id convention:
 *   services  → the valet product id (same id on every site, so item reports aggregate)
 *   vouchers  → "voucher-{id}" (prefixed so voucher ids never collide with service ids)
 * The site a service is booked at is sent as item `location_id` plus event-level site params.
 */

import { siteConfig } from "@/config/site";
import { pushEcommerce, storageGet, storageSet } from "./data-layer";
import type { DataLayerObject, EcommerceItem } from "./types";

export const CURRENCY = "EUR";
const BRAND = siteConfig.name;

export const money = (n: number | string | null | undefined): number | undefined => {
  const v = typeof n === "string" ? parseFloat(n) : n;
  return v == null || !Number.isFinite(v) ? undefined : Math.round(v * 100) / 100;
};

const idOf = (v: string | number | null | undefined) =>
  v === null || v === undefined || v === "" ? undefined : String(v);

// ── Item builders ────────────────────────────────────────────────────────────

export interface ServiceItemInput {
  productId?: string | number | null;
  name: string;
  category?: string | null;
  /** Vehicle type / product type of the site product, when the API provides it. */
  variantType?: string | null;
  siteId?: string | number | null;
  price?: number | string | null;
  /** Amount knocked off the list price (e.g. a site discount). */
  discount?: number | null;
  listId?: string;
  listName?: string;
  index?: number;
}

export function serviceItem(i: ServiceItemInput): EcommerceItem {
  return {
    item_id: idOf(i.productId),
    item_name: i.name,
    item_brand: BRAND,
    item_category: i.category ?? undefined,
    item_category2: i.variantType ?? undefined,
    location_id: idOf(i.siteId),
    price: money(i.price),
    discount: i.discount && i.discount > 0 ? money(i.discount) : undefined,
    item_list_id: i.listId,
    item_list_name: i.listName,
    index: i.index,
    quantity: 1,
  };
}

export function voucherItem(i: {
  voucherId: string | number;
  name: string;
  price?: number | string | null;
  category?: string | null;
}): EcommerceItem {
  return {
    item_id: `voucher-${i.voucherId}`,
    item_name: i.name,
    item_brand: BRAND,
    item_category: "Gift Voucher",
    item_category2: i.category ?? undefined,
    price: money(i.price),
    quantity: 1,
  };
}

const sumValue = (items: EcommerceItem[]) =>
  money(items.reduce((s, it) => s + (Number(it.price) || 0) * (it.quantity || 1), 0)) ?? 0;

/** Event-level context shared by checkout events. */
export interface CheckoutContext extends DataLayerObject {
  /** "booking" | "voucher_booking" | "gift_voucher" */
  checkout_type: string;
  site_id?: string;
  site_name?: string;
}

// ── Events ───────────────────────────────────────────────────────────────────

export function trackViewItemList(listId: string, listName: string, items: EcommerceItem[]): void {
  if (!items.length) return;
  pushEcommerce("view_item_list", {
    item_list_id: listId,
    item_list_name: listName,
    items: items.map((it, index) => ({ ...it, item_list_id: listId, item_list_name: listName, index })),
  });
}

export function trackSelectItem(listId: string, listName: string, item: EcommerceItem): void {
  pushEcommerce("select_item", {
    item_list_id: listId,
    item_list_name: listName,
    items: [{ ...item, item_list_id: listId, item_list_name: listName }],
  });
}

export function trackBeginCheckout(items: EcommerceItem[], context: CheckoutContext, value?: number): void {
  pushEcommerce("begin_checkout", { currency: CURRENCY, value: value ?? sumValue(items), items }, context);
}

export function trackAddPaymentInfo(
  items: EcommerceItem[],
  paymentType: string,
  context: CheckoutContext,
  value?: number
): void {
  pushEcommerce(
    "add_payment_info",
    { currency: CURRENCY, value: value ?? sumValue(items), payment_type: paymentType, items },
    context
  );
}

// ── Checkout stash (links the checkout to the confirmation page) ─────────────
//
// The confirmation page gets an order id (or a Stripe payment_intent for Apple Pay)
// but not the product ids. The checkout stores its items in sessionStorage under
// that key just before redirecting, which survives the round-trip to the payment
// provider within the same tab.

const STASH_KEY = "cv_analytics_checkout";

export interface CheckoutStash {
  value: number;
  items: EcommerceItem[];
  payment_type?: string;
  context: CheckoutContext;
}

export function stashCheckout(key: string | number | null | undefined, data: CheckoutStash): void {
  if (key === null || key === undefined || key === "") return;
  const all = storageGet<Record<string, CheckoutStash>>("session", STASH_KEY) ?? {};
  all[String(key)] = data;
  const keys = Object.keys(all);
  for (const k of keys.slice(0, Math.max(0, keys.length - 5))) delete all[k];
  storageSet("session", STASH_KEY, all);
}

export function readCheckoutStash(key: string | number | null | undefined): CheckoutStash | null {
  if (key === null || key === undefined || key === "") return null;
  return storageGet<Record<string, CheckoutStash>>("session", STASH_KEY)?.[String(key)] ?? null;
}

// ── Purchase (deduplicated per transaction) ──────────────────────────────────

const SENT_KEY = "cv_analytics_purchases";

export function trackPurchase(p: {
  transactionId: string;
  value: number;
  items: EcommerceItem[];
  paymentType?: string;
  context: CheckoutContext;
}): void {
  const sent = storageGet<string[]>("local", SENT_KEY) ?? [];
  if (sent.includes(p.transactionId)) return; // reload / back-button: already counted
  storageSet("local", SENT_KEY, [...sent, p.transactionId].slice(-50));

  pushEcommerce(
    "purchase",
    {
      transaction_id: p.transactionId,
      currency: CURRENCY,
      value: money(p.value) ?? 0,
      items: p.items,
    },
    { ...p.context, payment_type: p.paymentType }
  );
}
