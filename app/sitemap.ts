import type { MetadataRoute } from "next";

/**
 * Dynamic SEO Sitemap
 * ------------------------------------------------------------
 * Built at request time (no-store), driven by:
 *   - Static core routes (home, about, blogs, locations,
 *     contact, gift vouchers, etc.)
 *   - The website Header & Footer menu items from the Layout API
 *     (so any CMS page/link added to a menu is picked up automatically)
 *   - Published blog posts (paginated `/posts`)
 *   - Locations & individual sites (`/sites`)
 *
 * Change frequency + priority are tuned for an SEO-first car wash /
 * valeting website. Duplicate URLs are de-duplicated automatically.
 */

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "https://alpha.crystalvalet.ie/api/v1";

// Production domain fallback when the env var isn't set at build time.
const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://crystalvalet.ie";

const url = (path: string) => `${SITE_URL.replace(/\/$/, "")}${path}`;

/* ── Static core routes ─────────────────────────────────────────────────────── */
const staticRoutes: MetadataRoute.Sitemap = [
  { url: url("/"), changeFrequency: "daily", priority: 1 },
  { url: url("/about-us"), changeFrequency: "monthly", priority: 0.8 },
  { url: url("/blogs"), changeFrequency: "daily", priority: 0.8 },
  { url: url("/locations"), changeFrequency: "weekly", priority: 0.8 },
  { url: url("/contact-us"), changeFrequency: "yearly", priority: 0.7 },
  { url: url("/gift-voucher"), changeFrequency: "monthly", priority: 0.7 },
  { url: url("/booking"), changeFrequency: "monthly", priority: 0.6 },
];

/* ── API fetch helpers (cache never, so sitemap stays fresh) ───────────────── */
async function fetchJson<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_BASE_URL}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    // Never break the sitemap because the API is unreachable.
    return null;
  }
}

/**
 * Extract every internal (site) href from a nested object (layout Puck
 * data, nav items, footer columns …). Recursively walks the tree.
 */
function collectInternalLinks(node: unknown, found: Set<string>): void {
  if (!node) return;
  if (Array.isArray(node)) {
    for (const item of node) collectInternalLinks(item, found);
    return;
  }
  if (typeof node === "object") {
    const obj = node as Record<string, unknown>;
    for (const [key, value] of Object.entries(obj)) {
      if (key === "href" && typeof value === "string") {
        const href = value.split(/[?#]/)[0].trim();
        if (href.startsWith("/") && !href.startsWith("//")) found.add(href);
      }
      collectInternalLinks(value, found);
    }
  }
}

/* ── Layout (header + footer menu) links ───────────────────────────────────── */
async function getLayoutLinks(): Promise<string[]> {
  const layout = await fetchJson<any>("/layout");
  if (!layout?.data) return [];

  const links = new Set<string>();
  const header = layout.data.header;
  const footer = layout.data.footer;

  // header / footer may be a Puck object or a setting object
  collectInternalLinks(header, links);
  collectInternalLinks(footer, links);

  // Tolerate settings-style payloads: { data: { settings: { layout } } }
  const settings = (layout as any).data?.settings;
  if (settings) {
    collectInternalLinks(settings.header_content, links);
    collectInternalLinks(settings.footer_content, links);
    collectInternalLinks(settings.layout, links);
  }

  return [...links];
}

/* ── Blog posts (paginated) ────────────────────────────────────────────────── */
async function getBlogPosts(): Promise<MetadataRoute.Sitemap[number][]> {
  const posts: MetadataRoute.Sitemap[number][] = [];
  let page = 1;
  let perPage = 100;
  let totalPages = 1;

  // First call discovers total; subsequent calls walk the rest.
  for (;;) {
    const data = await fetchJson<any>(
      `/posts?page=${page}&per_page=${perPage}`,
    );
    if (!data) break;

    const items: any[] =
      data.data?.posts || data.data?.items || data.items || data.data || [];

    const batch = items
      .filter(
        (p: any) => p && p.status === "published" && typeof p.slug === "string",
      )
      .map((p: any): MetadataRoute.Sitemap[number] => ({
        url: url(`/blogs/${p.slug}`),
        lastModified: p.published_at || p.updated_at || p.created_at,
        changeFrequency: "monthly",
        priority: 0.6,
      }));

    posts.push(...batch);

    const pagination = data.data?.pagination || data.pagination;
    if (pagination?.last_page) {
      totalPages = pagination.last_page;
      if (page >= totalPages) break;
      page += 1;
    } else {
      break;
    }
  }

  return posts;
}

/* ── Locations + sites ─────────────────────────────────────────────────────── */
async function getLocationRoutes(): Promise<{
  routes: MetadataRoute.Sitemap[number][];
  prefixes: string[];
}> {
  const sites = await fetchJson<any>("/sites");
  const locations: any[] = sites?.data?.locations || sites?.data || [];
  const routes: MetadataRoute.Sitemap[number][] = [];
  const prefixes: string[] = [];

  for (const location of locations ?? []) {
    if (!location?.url_prefix) continue;
    prefixes.push(location.url_prefix);
    routes.push({
      url: url(`/locations/${location.url_prefix}`),
      changeFrequency: "weekly",
      priority: 0.8,
    });

    for (const site of location.sites ?? []) {
      if (!site?.slug) continue;
      const sitePath = `/${location.url_prefix}/${site.slug}`;
      routes.push({
        url: url(sitePath === "/car-valeting-dublin/ilac-shopping-centre-dublin-1"
          ? sitePath
          : `/locations${sitePath}`),
        changeFrequency: "weekly",
        priority: 0.7,
      });
    }
  }

  return { routes, prefixes };
}

/* Map a ChangeFrequency-friendly string for dynamic menu links */
function changeFrequencyFor(path: string): MetadataRoute.Sitemap[number]["changeFrequency"] {
  if (path === "/" || path.startsWith("/blogs")) return "daily";
  if (path.startsWith("/locations") || path.startsWith("/services"))
    return "weekly";
  if (path.startsWith("/contact")) return "yearly";
  return "monthly";
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Run all data fetches in parallel for speed.
  const [layoutLinks, blogPosts, { routes: locationRoutes, prefixes }] =
    await Promise.all([
      getLayoutLinks(),
      getBlogPosts(),
      getLocationRoutes(),
    ]);

  const locationPrefixes = new Set(prefixes);

  // Any internal link found in the header/footer menus that isn't an
  // authenticated / admin / transaction flow becomes a sitemap entry.
  const EXCLUDED_PREFIXES = [
    "/admin",
    "/builder",
    "/editor",
    "/checkout",
    "/payment",
    "/user-dashboard",
    "/user-login",
    "/api",
    "/_next",
  ];
  const blocked = (p: string) =>
    EXCLUDED_PREFIXES.some((prefix) => p.startsWith(prefix)) ||
    p === "/" || // home added from staticRoutes already
    p === "/services" || p.startsWith("/services/") || // static services pages were removed
    p.startsWith("/blogs") || // handled by blog posts
    p.startsWith("/locations/"); // handled by locations + sites

  const menuRoutes: MetadataRoute.Sitemap[number][] = [];
  for (const link of layoutLinks) {
    if (blocked(link)) continue;

    // Normalise legacy footer links that point straight at a location prefix
    // (e.g. "/car-valeting-dublin") into the canonical "/locations/<prefix>"
    // URL so we never emit duplicate / thin-content location URLs.
    const segments = link.split("/").filter(Boolean);
    if (
      !link.startsWith("/locations/") &&
      segments.length === 1 &&
      locationPrefixes.has(segments[0])
    ) {
      continue; // canonical location URL is added from /sites
    }

    menuRoutes.push({
      url: url(link),
      changeFrequency: changeFrequencyFor(link),
      priority: 0.6,
    });
  }

  // De-duplicate by URL, preserving the highest priority in the map order.
  const seen = new Map<string, MetadataRoute.Sitemap[number]>();
  const all = [
    ...staticRoutes,
    ...menuRoutes,
    ...blogPosts,
    ...locationRoutes,
  ];
  for (const entry of all) {
    const existing = seen.get(entry.url);
    if (!existing || (entry.priority ?? 0) > (existing.priority ?? 0)) {
      seen.set(entry.url, entry);
    }
  }

  return [...seen.values()];
}
