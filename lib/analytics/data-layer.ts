/**
 * Central, safe access to window.dataLayer.
 *
 * - All pushes go through here (no direct window.dataLayer.push elsewhere).
 * - Values are cleaned: undefined / null / "" / NaN are dropped, so GTM never sees
 *   "undefined" strings.
 * - A PII guard drops keys that carry personal data and any value that looks like
 *   an email address or phone number.
 * - Events are held until the current page's `page_data` has been pushed, so every
 *   event lands after the page context GTM tags depend on.
 */

import type { DataLayerObject, DataLayerValue } from "./types";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

const isBrowser = () => typeof window !== "undefined";
const isDev = process.env.NODE_ENV !== "production";

export function getDataLayer(): unknown[] | null {
  if (!isBrowser()) return null;
  window.dataLayer = window.dataLayer || [];
  return window.dataLayer;
}

// ── PII guard ────────────────────────────────────────────────────────────────

/** Keys that must never be sent to GTM, whatever their value. */
const BLOCKED_KEY =
  /^(e-?mail|.*_email|phone|.*_phone|tel|mobile|password|pass|otp|token|.*_token|name|full_?name|first_?name|last_?name|customer_name|recipient_name|address|street|postcode|eircode|registration|car_?reg|card.*|cvc|iban|message|comment|comments|order_comments|voucher_message|voucher_code|unique_code|client_secret)$/i;

const EMAIL_RE = /[^\s@]+@[^\s@]+\.[^\s@]+/;
const PHONE_RE = /^\+?[\d\s().-]{9,}$/;

/** `key` lets identifiers (transaction_id, item_id, …) skip the phone heuristic. */
export function looksLikePII(value: string, key = ""): boolean {
  if (EMAIL_RE.test(value)) return true;
  if (/_id$/i.test(key)) return false;
  return PHONE_RE.test(value.trim()) && value.replace(/\D/g, "").length >= 9;
}

/** Recursively removes empty values and PII. Returns undefined when nothing is left. */
export function cleanValue(value: DataLayerValue, key = ""): DataLayerValue {
  if (key && BLOCKED_KEY.test(key)) {
    if (isDev) console.warn(`[dataLayer] dropped blocked key "${key}"`);
    return undefined;
  }
  if (value === null || value === undefined) return undefined;
  if (typeof value === "number") return Number.isFinite(value) ? value : undefined;
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    const v = value.trim();
    if (!v) return undefined;
    if (looksLikePII(v, key)) {
      if (isDev) console.warn(`[dataLayer] dropped PII-looking value for "${key}"`);
      return undefined;
    }
    return v;
  }
  if (Array.isArray(value)) {
    const arr = value.map((v) => cleanValue(v)).filter((v) => v !== undefined);
    return arr.length ? arr : undefined;
  }
  const out: DataLayerObject = {};
  for (const [k, v] of Object.entries(value)) {
    const c = cleanValue(v, k);
    if (c !== undefined) out[k] = c;
  }
  return Object.keys(out).length ? out : undefined;
}

export function clean<T extends DataLayerObject>(obj: T): Partial<T> {
  return (cleanValue(obj) as Partial<T>) ?? {};
}

// ── Raw push ─────────────────────────────────────────────────────────────────

/** Low-level push. Use pushEvent / pushEcommerce unless you are resetting keys. */
export function rawPush(payload: Record<string, unknown>): void {
  const dl = getDataLayer();
  if (!dl) return;
  dl.push(payload);
  if (isDev && process.env.NEXT_PUBLIC_ANALYTICS_DEBUG === "true") {
    console.debug("[dataLayer]", payload);
  }
}

// ── Page gate (events wait for page_data) ────────────────────────────────────

let lastPageDataPath: string | null = null;
let queue: Array<() => void> = [];
let flushTimer: ReturnType<typeof setTimeout> | null = null;
/** Safety net: if a route never pushes page_data, queued events still go out. */
const GATE_TIMEOUT_MS = 3000;

export function normalizePath(path: string): string {
  const p = path.split(/[?#]/)[0] || "/";
  return p.length > 1 ? p.replace(/\/+$/, "") : p;
}

function flushQueue() {
  if (flushTimer) clearTimeout(flushTimer);
  flushTimer = null;
  const pending = queue;
  queue = [];
  pending.forEach((fn) => fn());
}

/** Called by the page module right after a page_data push. */
export function markPageDataPushed(path: string): void {
  lastPageDataPath = normalizePath(path);
  flushQueue();
}

function whenPageReady(fn: () => void) {
  if (!isBrowser()) return;
  if (lastPageDataPath === normalizePath(window.location.pathname)) {
    fn();
    return;
  }
  queue.push(fn);
  if (!flushTimer) flushTimer = setTimeout(flushQueue, GATE_TIMEOUT_MS);
}

// ── Public push helpers ──────────────────────────────────────────────────────

/** Push a non-ecommerce event. Params are cleaned and PII-filtered. */
export function pushEvent(event: string, params: DataLayerObject = {}): void {
  whenPageReady(() => rawPush({ event, ...clean(params) }));
}

/**
 * Push a GA4 ecommerce event. The previous ecommerce object is cleared first
 * (GA4 recommendation) so items never merge across events.
 */
export function pushEcommerce(
  event: string,
  ecommerce: DataLayerObject,
  params: DataLayerObject = {}
): void {
  whenPageReady(() => {
    rawPush({ ecommerce: null });
    rawPush({ event, ...clean(params), ecommerce: clean(ecommerce) });
  });
}

// ── Small storage helpers (never throw) ──────────────────────────────────────

export function storageGet<T>(store: "local" | "session", key: string): T | null {
  try {
    const s = store === "local" ? window.localStorage : window.sessionStorage;
    const raw = s.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function storageSet(store: "local" | "session", key: string, value: unknown): void {
  try {
    const s = store === "local" ? window.localStorage : window.sessionStorage;
    s.setItem(key, JSON.stringify(value));
  } catch {
    // storage unavailable (private mode, blocked) — tracking degrades gracefully
  }
}
