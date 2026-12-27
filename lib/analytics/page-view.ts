/**
 * page_data — one push per page view (initial load and every client-side navigation).
 *
 * Title, canonical and language are read from the rendered document so the Data
 * Layer always matches what the page actually shows (and what search engines see).
 */

import { clean, markPageDataPushed, normalizePath, rawPush } from "./data-layer";
import type { PageContext, PageInfoInput } from "./types";

/** Query parameters allowed into page_url (campaign attribution only). Everything else is stripped. */
const ALLOWED_QUERY_PARAM = /^(utm_[a-z_]+|gclid|gbraid|wbraid|dclid|fbclid|msclkid)$/i;

/**
 * Current URL without fragments and without non-campaign query parameters.
 * Booking / voucher URLs carry free text (e.g. a personal voucher message), so
 * the query string is never forwarded wholesale.
 */
export function sanitizedPageUrl(href: string = window.location.href): string {
  try {
    const url = new URL(href);
    const kept = new URLSearchParams();
    url.searchParams.forEach((value, key) => {
      if (ALLOWED_QUERY_PARAM.test(key)) kept.append(key, value);
    });
    url.hash = "";
    url.search = kept.toString();
    return url.toString();
  } catch {
    return window.location.origin + window.location.pathname;
  }
}

function readCanonical(): string | undefined {
  return document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.href || undefined;
}

/** Keys that belong to a single page; reset before each page_data so nothing carries over. */
const PAGE_SCOPED_KEYS = { page: null, article: null, location: null, site: null, ecommerce: null };

/** On client navigation Next.js may commit the new <title> a moment after the page. */
const TITLE_WAIT_MS = 1000;

let lastPushedTitle: string | null = null;
let pending: { flush: () => void } | null = null;

export function pushPageData(input: PageInfoInput, context: PageContext = {}): void {
  if (typeof window === "undefined") return;

  // A previous page still waiting for its title is sent first, keeping order intact.
  pending?.flush();

  const path = normalizePath(window.location.pathname);
  const url = sanitizedPageUrl();

  const send = () => {
    pending = null;
    const title = document.title.trim();
    lastPushedTitle = title;

    const page = clean({
      page_type: input.page_type,
      page_title: title,
      page_url: url,
      page_path: path,
      page_language: document.documentElement.lang || undefined,
      canonical_url: readCanonical(),
      page_id: input.page_id != null ? String(input.page_id) : undefined,
      page_category: input.page_category ?? undefined,
      page_author: input.page_author ?? undefined,
      page_template: input.page_template ?? undefined,
      content_type: input.content_type ?? undefined,
      breadcrumb: input.breadcrumb?.filter(Boolean).join(" > ") || undefined,
    });

    rawPush({ ...PAGE_SCOPED_KEYS });
    rawPush({ event: "page_data", page, ...clean({ ...context }) });
    markPageDataPushed(path);
  };

  const titleIsStale = () => {
    const t = document.title.trim();
    return !t || (lastPushedTitle !== null && t === lastPushedTitle);
  };

  if (!titleIsStale()) {
    send();
    return;
  }

  let done = false;
  const finish = () => {
    if (done) return;
    done = true;
    observer.disconnect();
    clearTimeout(timer);
    send();
  };
  const observer = new MutationObserver(() => {
    if (!titleIsStale()) finish();
  });
  observer.observe(document.documentElement, { subtree: true, childList: true, characterData: true });
  const timer = setTimeout(finish, TITLE_WAIT_MS);
  pending = { flush: finish };
}
