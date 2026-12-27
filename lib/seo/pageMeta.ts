/**
 * Page SEO helpers (server-safe).
 *
 * Builds Next.js Metadata + JSON-LD for a CMS / Puck page from the fields the
 * page builder saves (`page.seo`, `page.social`), falling back to any legacy
 * values stored inside the Puck root props.
 */

import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { absoluteUrl, resolveCanonical } from "@/lib/seo/canonical";

/* eslint-disable @typescript-eslint/no-explicit-any */

type AnyPage = {
  title?: string;
  slug?: string;
  content?: unknown;
  seo?: Record<string, any> | null;
  social?: Record<string, any> | null;
  [k: string]: any;
};

const clean = (v: unknown): string | undefined => {
  if (typeof v !== "string") return undefined;
  const t = v.trim();
  return t ? t : undefined;
};

const MIN_TITLE = 30;
const MAX_TITLE = 60;

/**
 * Keep titles in Google's sweet spot (30–60 chars). Short titles get the brand,
 * then a descriptor, appended — but never pushed past 60 characters.
 */
export function ensureTitleLength(title: string | undefined): string | undefined {
  if (!title) return title;
  let t = title.trim();
  if (t.length >= MIN_TITLE) return t;
  const brand = siteConfig.name;
  if (!t.toLowerCase().includes(brand.toLowerCase()) && (t + ` | ${brand}`).length <= MAX_TITLE) {
    t = `${t} | ${brand}`;
  }
  if (t.length < MIN_TITLE) {
    for (const suffix of [" Car Valeting Ireland", " Ireland"]) {
      if ((t + suffix).length <= MAX_TITLE) {
        t = t + suffix;
        break;
      }
    }
  }
  return t;
}

export function parsePuckContent(content: unknown): any | null {
  if (!content) return null;
  if (typeof content === "object") return content;
  try {
    return JSON.parse(String(content));
  } catch {
    return null;
  }
}

/** Build Next.js metadata for a page. `path` is the public path, e.g. "/car-valeting-dublin". */
export function buildPageMetadata(page: AnyPage, path: string, fallbackTitle?: string): Metadata {
  const seo = page.seo ?? {};
  const social = page.social ?? {};
  const root = parsePuckContent(page.content)?.root?.props ?? {};
  const legacyMeta = root.meta ?? {};
  const legacySocial = root.social ?? {};

  const title = ensureTitleLength(clean(seo.title) ?? clean(root.title) ?? clean(page.title) ?? fallbackTitle);
  const description = clean(seo.description) ?? clean(legacyMeta.description);
  const keywords = clean(seo.keywords) ?? clean(legacyMeta.keywords);
  // Custom canonical (cleaned up) or the page's own public URL — always absolute
  const canonical = absoluteUrl(resolveCanonical(clean(seo.canonical_url) ?? clean(legacyMeta.canonical_url), path));

  const noIndex = seo.is_noindex === true || legacyMeta.is_noindex === true;
  const noFollow = seo.is_nofollow === true || legacyMeta.is_nofollow === true;

  const ogTitle = clean(social.og_title) ?? clean(legacySocial.og_title) ?? title;
  const ogDescription = clean(social.og_description) ?? clean(legacySocial.og_description) ?? description;
  const ogImage = clean(social.og_image_url) ?? clean(legacySocial.og_image_url);

  const twTitle = clean(social.twitter_title) ?? clean(legacySocial.twitter_title) ?? ogTitle;
  const twDescription = clean(social.twitter_description) ?? clean(legacySocial.twitter_description) ?? ogDescription;
  const twImage = clean(social.twitter_image_url) ?? clean(legacySocial.twitter_image_url) ?? ogImage;

  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    robots: noIndex || noFollow ? { index: !noIndex, follow: !noFollow } : undefined,
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      url: canonical,
      title: ogTitle,
      description: ogDescription,
      images: ogImage ? [{ url: ogImage, width: 1200, height: 630, alt: ogTitle }] : undefined,
    },
    twitter: {
      card: twImage ? "summary_large_image" : "summary",
      title: twTitle,
      description: twDescription,
      images: twImage ? [twImage] : undefined,
    },
  };
}

/**
 * JSON-LD blocks for a page: the schema saved in the builder (seo.schema_markup)
 * plus any legacy root.props.structuredData. Invalid JSON is skipped so a typo
 * never breaks the page; each valid block is re-serialised safely.
 */
export function getPageSchemas(page: AnyPage): string[] {
  const root = parsePuckContent(page.content)?.root?.props ?? {};
  const raw = [page.seo?.schema_markup, root.structuredData?.schema_markup].filter(
    (s): s is string => typeof s === "string" && s.trim() !== ""
  );

  const out: string[] = [];
  for (const r of raw) {
    // Allow users to paste the whole <script> tag
    const body = r.replace(/^\s*<script[^>]*>/i, "").replace(/<\/script>\s*$/i, "").trim();
    try {
      const parsed = JSON.parse(body);
      // escape "<" so content can never close the script tag
      const json = JSON.stringify(parsed).replace(/</g, "\\u003c");
      if (!out.includes(json)) out.push(json);
    } catch {
      // invalid JSON — skip
    }
  }
  return out;
}
