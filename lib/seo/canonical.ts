/**
 * Canonical URL + public path helpers.
 * Shared by the page builder (client) and the public routes (server), so the
 * canonical shown in the editor is exactly what the live page outputs.
 */

import { siteConfig } from "@/config/site";

export const SITE_URL = siteConfig.url.replace(/\/+$/, "");

/**
 * Clean up a canonical typed by an editor.
 *  ""                              → "" (use the page's default)
 *  "car-valeting-dublin"           → "/car-valeting-dublin"
 *  "/Car-Valeting-Dublin/"         → "/car-valeting-dublin"  (path lower-cased, no trailing slash)
 *  "crystalvalet.ie/x"             → "https://crystalvalet.ie/x"
 *  "https://crystalvalet.ie/x/"    → "https://crystalvalet.ie/x"
 */
export function normalizeCanonical(raw: string | null | undefined): string {
  let v = (raw ?? "").trim().replace(/\s+/g, "");
  if (!v) return "";

  // bare domain → https
  if (!/^https?:\/\//i.test(v) && !v.startsWith("/") && /^[a-z0-9-]+(\.[a-z0-9-]+)+(\/|$)/i.test(v)) {
    v = `https://${v}`;
  }

  if (/^https?:\/\//i.test(v)) {
    try {
      const u = new URL(v);
      u.hash = "";
      let path = u.pathname.replace(/\/{2,}/g, "/");
      if (path.length > 1) path = path.replace(/\/+$/, "");
      return `${u.protocol}//${u.host.toLowerCase()}${path === "/" ? "" : path.toLowerCase()}${u.search}` || v;
    } catch {
      return v;
    }
  }

  // relative path
  v = v.replace(/#.*$/, "");
  const [p, q] = v.split("?");
  let path = ("/" + p.replace(/^\/+/, "")).replace(/\/{2,}/g, "/").toLowerCase();
  if (path.length > 1) path = path.replace(/\/+$/, "");
  return q ? `${path}?${q}` : path;
}

/** Absolute URL for a path or URL. */
export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const p = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return p === "/" ? SITE_URL : `${SITE_URL}${p}`;
}

/** The canonical the live page will output: the custom one, or the page's own path. */
export function resolveCanonical(custom: string | null | undefined, defaultPath: string): string {
  return normalizeCanonical(custom) || defaultPath;
}

type SiteLike = { slug: string };
type LocationLike = { url_prefix: string; sites?: SiteLike[] };

/**
 * Where a CMS page is actually served on the public site.
 *   home                       → /
 *   a location's own page      → /{url_prefix}
 *   a site page ("oranmore-tesco" or "car-valeting-galway/oranmore-tesco")
 *                              → /{url_prefix}/{site-slug}
 *   anything else              → /{slug}
 */
export function resolvePublicPath(slug: string, locations: LocationLike[] = []): string {
  const s = (slug || "").trim().replace(/^\/+|\/+$/g, "").toLowerCase();
  if (!s || s === "home") return "/";

  if (locations.some((l) => l.url_prefix.toLowerCase() === s)) return `/${s}`;

  // "prefix/site" already
  const [first, second] = s.split("/");
  if (second) {
    const loc = locations.find((l) => l.url_prefix.toLowerCase() === first);
    if (loc?.sites?.some((x) => x.slug.toLowerCase() === second)) return `/${first}/${second}`;
    return `/${s}`;
  }

  // a bare site slug lives under its location
  for (const loc of locations) {
    if (loc.sites?.some((x) => x.slug.toLowerCase() === s)) return `/${loc.url_prefix.toLowerCase()}/${s}`;
  }
  return `/${s}`;
}

export type CanonicalHint = { level: "ok" | "info" | "warn" | "error"; text: string };

/** Plain-language feedback for the canonical field in the editor. */
export function canonicalHints(custom: string, defaultPath: string, opts: { noindex?: boolean } = {}): CanonicalHint[] {
  const hints: CanonicalHint[] = [];
  const raw = custom.trim();
  const norm = normalizeCanonical(raw);
  const defaultAbs = absoluteUrl(defaultPath);

  if (!raw) {
    hints.push({ level: "ok", text: "Using this page's own URL (recommended)." });
  } else {
    if (/\s/.test(raw)) hints.push({ level: "error", text: "Remove spaces from the URL." });
    const abs = absoluteUrl(norm);
    let host = "";
    try {
      host = new URL(abs).host;
    } catch {
      hints.push({ level: "error", text: "This isn't a valid URL." });
    }
    const siteHost = new URL(SITE_URL).host.replace(/^www\./, "");
    if (host && host.replace(/^www\./, "") !== siteHost) {
      hints.push({
        level: "warn",
        text: `Points to another website (${host}). Google will treat that site as the original and may not index this page.`,
      });
    } else if (abs.replace(/\/$/, "") === defaultAbs.replace(/\/$/, "")) {
      hints.push({ level: "ok", text: "Same as this page's URL — you can leave the field empty." });
    } else if (host) {
      hints.push({
        level: "info",
        text: "Points to a different page. Use this only for duplicates — this page won't rank on its own.",
      });
    }
    if (/^http:\/\//i.test(norm)) hints.push({ level: "warn", text: "Use https:// rather than http://." });
    if (norm.includes("?")) hints.push({ level: "warn", text: "Canonical URLs usually shouldn't contain ?query parameters." });
    if (raw !== norm && norm) hints.push({ level: "info", text: `Will be cleaned up to: ${norm}` });
  }
  if (opts.noindex && raw && norm && absoluteUrl(norm) !== defaultAbs) {
    hints.push({ level: "warn", text: "“noindex” + a canonical to another page sends Google mixed signals — pick one." });
  }
  return hints;
}
