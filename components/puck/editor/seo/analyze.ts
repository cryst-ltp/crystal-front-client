/**
 * On-page SEO analysis for a Puck page.
 * Reads the live builder data (blocks) + the page's SEO fields and returns a
 * score and an actionable checklist — similar to Yoast / RankMath.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

import { canonicalHints } from "@/lib/seo/canonical";

export type SeoFields = {
  title: string;
  slug: string;
  focusKeyword: string;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  canonicalUrl: string;
  isNoIndex: boolean;
  isNoFollow: boolean;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  schemaMarkup: string;
};

export type CheckStatus = "good" | "ok" | "bad" | "info";
export type SeoCheck = {
  id: string;
  group: "Basics" | "Content" | "Social & technical";
  status: CheckStatus;
  label: string;
  tip?: string;
  weight: number;
};

export type PageContent = {
  text: string;
  words: number;
  headings: { level: number; text: string }[];
  h1Count: number;
  images: { src: string; alt: string }[];
  internalLinks: number;
  externalLinks: number;
  faqs: { question: string; answer: string }[];
};

// Blocks that render their own <h1> (title / hero blocks)
const H1_BLOCKS = new Set([
  "HeroSlider",
  "PageHeader",
  "DefaultSite",
  "DefaultBlogSingle",
  "SiteDetails",
  "LocationsFinder",
  "ServicesGrid",
  "EnquiryForm",
]);

const SKIP_KEYS = /^(id|type|className|anchorId|style|variant|level|alignment|align|layout|size|width|height|icon|platform|source|version)$/i;
const COLOR_KEY = /colou?r|background|bg$/i;
const SETTING_KEY =
  /(align|transform|position|mode|ratio|weight|shape|effect|fit|direction|stack|justify|captions|borders|transition|target|font|spacing|radius|shadow|opacity|columns?|gap|padding|margin)$/i;
const URL_KEY = /(url|href|link)$/i;
const IMG_KEY = /(image|img|src|photo|logo|thumbnail|poster|background)$/i;

const stripHtml = (html: string) =>
  html
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

const looksLikeUrl = (s: string) => /^(https?:)?\/\//i.test(s) || /^\/[^\s]*$/.test(s);
const isInternal = (href: string) =>
  href.startsWith("/") && !href.startsWith("//") ? true : /crystalvalet/i.test(href);

export function extractContent(data: any): PageContent {
  const texts: string[] = [];
  const headings: { level: number; text: string }[] = [];
  const images: { src: string; alt: string }[] = [];
  const faqs: { question: string; answer: string }[] = [];
  let h1Count = 0;
  let internalLinks = 0;
  let externalLinks = 0;

  const addLink = (href: string) => {
    if (!href || href === "#" || href.startsWith("mailto:") || href.startsWith("tel:")) return;
    if (isInternal(href)) internalLinks++;
    else if (/^https?:/i.test(href)) externalLinks++;
  };

  const scanHtml = (html: string) => {
    for (const m of html.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/gi)) {
      const level = Number(m[1]);
      headings.push({ level, text: stripHtml(m[2]) });
      if (level === 1) h1Count++;
    }
    for (const m of html.matchAll(/<a\s[^>]*href=["']([^"']+)["']/gi)) addLink(m[1]);
    for (const m of html.matchAll(/<img\s[^>]*>/gi)) {
      const src = /src=["']([^"']+)["']/i.exec(m[0])?.[1] ?? "";
      const alt = /alt=["']([^"']*)["']/i.exec(m[0])?.[1] ?? "";
      images.push({ src, alt });
    }
    texts.push(stripHtml(html));
  };

  const scanObject = (obj: any) => {
    if (!obj || typeof obj !== "object") return;
    const entries = Object.entries(obj);
    const altValue = (entries.find(([k]) => /alt/i.test(k))?.[1] as string) ?? "";
    for (const [k, v] of entries) {
      if (SKIP_KEYS.test(k) || k === "blockStyle") continue;
      if (typeof v === "string") {
        const s = v.trim();
        if (!s) continue;
        if (COLOR_KEY.test(k) && !IMG_KEY.test(k)) continue;
        if (IMG_KEY.test(k) && looksLikeUrl(s)) {
          images.push({ src: s, alt: altValue || "" });
          continue;
        }
        if (URL_KEY.test(k)) {
          addLink(s);
          continue;
        }
        if (/<[a-z][\s\S]*>/i.test(s)) scanHtml(s);
        else if (
          !looksLikeUrl(s) &&
          !/^#?[0-9a-f]{3,8}$/i.test(s) &&
          !SETTING_KEY.test(k) &&
          // single lowercase tokens ("center", "none", "h2", "16px") are settings, not copy
          !/^[a-z0-9_./%-]+$/.test(s)
        )
          texts.push(s);
      } else if (Array.isArray(v)) {
        if (v.every((x) => x && typeof x === "object" && "type" in x && "props" in x)) v.forEach(walk);
        else v.forEach((x) => scanObject(x));
      } else if (v && typeof v === "object") {
        scanObject(v);
      }
    }
  };

  const walk = (item: any) => {
    if (!item?.props) return;
    const { type, props } = item;
    if (type === "HeadingBlock") {
      const level = Number(String(props.level ?? "h2").replace("h", "")) || 2;
      headings.push({ level, text: props.text ?? "" });
      if (level === 1) h1Count++;
    } else if (H1_BLOCKS.has(type)) {
      h1Count++;
      headings.push({ level: 1, text: props.title ?? props.heading ?? "" });
    }
    if (type === "FAQBlock" && Array.isArray(props.items)) {
      props.items.forEach((f: any) => f?.question && faqs.push({ question: f.question, answer: f.answer ?? "" }));
    }
    scanObject(props);
  };

  (data?.content ?? []).forEach(walk);
  Object.values(data?.zones ?? {}).forEach((z: any) => Array.isArray(z) && z.forEach(walk));

  const text = texts.join(" ").replace(/\s+/g, " ").trim();
  const words = text ? text.split(" ").filter((w) => /[a-z0-9]/i.test(w)).length : 0;
  return { text, words, headings, h1Count, images, internalLinks, externalLinks, faqs };
}

const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const includesKeyword = (haystack: string, kw: string) => {
  const k = norm(kw);
  return !!k && norm(haystack).includes(k);
};

const countKeyword = (text: string, kw: string) => {
  const k = norm(kw);
  if (!k) return 0;
  const t = ` ${norm(text)} `;
  let n = 0;
  let i = t.indexOf(k);
  while (i !== -1) {
    n++;
    i = t.indexOf(k, i + k.length);
  }
  return n;
};

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 75);
}

export function isValidJson(s: string): { ok: boolean; error?: string } {
  if (!s.trim()) return { ok: true };
  const body = s.replace(/^\s*<script[^>]*>/i, "").replace(/<\/script>\s*$/i, "");
  try {
    JSON.parse(body);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export function analyzeSeo(f: SeoFields, c: PageContent, publicPath = "/"): { score: number; checks: SeoCheck[] } {
  const kw = f.focusKeyword.trim();
  const title = f.seoTitle.trim() || f.title.trim();
  const desc = f.seoDescription.trim();
  const slug = f.slug.trim() || slugify(f.title);
  const checks: SeoCheck[] = [];
  const add = (c: SeoCheck) => checks.push(c);

  // ── Basics ──
  add(
    kw
      ? { id: "kw", group: "Basics", status: "good", label: `Focus keyword: “${kw}”`, weight: 0 }
      : {
          id: "kw",
          group: "Basics",
          status: "info",
          label: "Set a focus keyword",
          tip: "The main phrase people search for, e.g. “car valeting Dublin”. Unlocks keyword checks.",
          weight: 0,
        }
  );

  const tl = title.length;
  add({
    id: "title-len",
    group: "Basics",
    weight: 10,
    status: !tl ? "bad" : tl >= 30 && tl <= 60 ? "good" : "ok",
    label: !tl ? "SEO title is missing" : `SEO title length: ${tl} characters`,
    tip: !tl ? "Add a meta title." : tl < 30 ? "A bit short — aim for 30–60 characters." : tl > 60 ? "May be cut off in Google — keep it under 60." : undefined,
  });

  if (kw)
    add({
      id: "title-kw",
      group: "Basics",
      weight: 8,
      status: includesKeyword(title, kw) ? "good" : "bad",
      label: includesKeyword(title, kw) ? "Focus keyword appears in the SEO title" : "Focus keyword is not in the SEO title",
      tip: includesKeyword(title, kw)
        ? norm(title).indexOf(norm(kw)) > 20
          ? "Tip: moving it closer to the start helps."
          : undefined
        : "Include the keyword, ideally near the start.",
    });

  const dl = desc.length;
  add({
    id: "desc-len",
    group: "Basics",
    weight: 10,
    status: !dl ? "bad" : dl >= 120 && dl <= 160 ? "good" : "ok",
    label: !dl ? "Meta description is missing" : `Meta description length: ${dl} characters`,
    tip: !dl
      ? "Google will pick random text from the page. Write a 120–160 character summary."
      : dl < 120
        ? "Short — aim for 120–160 characters."
        : dl > 160
          ? "Will be cut off — keep it under 160."
          : undefined,
  });

  if (kw)
    add({
      id: "desc-kw",
      group: "Basics",
      weight: 6,
      status: includesKeyword(desc, kw) ? "good" : "bad",
      label: includesKeyword(desc, kw) ? "Focus keyword appears in the meta description" : "Focus keyword is not in the meta description",
      tip: includesKeyword(desc, kw) ? undefined : "Google bolds matching words — it improves click-through.",
    });

  if (kw)
    add({
      id: "slug-kw",
      group: "Basics",
      weight: 6,
      status: includesKeyword(slug.replace(/-/g, " "), kw) ? "good" : "ok",
      label: includesKeyword(slug.replace(/-/g, " "), kw) ? "Focus keyword is in the URL" : "Focus keyword is not in the URL",
      tip: includesKeyword(slug.replace(/-/g, " "), kw) ? undefined : `e.g. /${slugify(kw)}`,
    });

  add({
    id: "slug-len",
    group: "Basics",
    weight: 4,
    status: !slug ? "bad" : slug.length <= 60 && /^[a-z0-9-/]+$/.test(slug) ? "good" : "ok",
    label: !slug ? "URL slug is missing" : slug.length <= 60 ? "URL is short and readable" : `URL is long (${slug.length} characters)`,
    tip: slug && !/^[a-z0-9-/]+$/.test(slug) ? "Use lowercase letters, numbers and hyphens only." : slug.length > 60 ? "Shorter URLs are easier to share and rank." : undefined,
  });

  // ── Content ──
  add({
    id: "h1",
    group: "Content",
    weight: 8,
    status: c.h1Count === 1 ? "good" : c.h1Count === 0 ? "bad" : "ok",
    label: c.h1Count === 1 ? "Page has one H1 heading" : c.h1Count === 0 ? "No H1 heading found" : `${c.h1Count} H1 headings found`,
    tip: c.h1Count === 0 ? "Add a Heading block set to H1 (or a Page Header / Hero)." : c.h1Count > 1 ? "Use a single H1; make the others H2." : undefined,
  });

  if (kw) {
    const inHeading = c.headings.some((h) => h.level <= 3 && includesKeyword(h.text, kw));
    add({
      id: "heading-kw",
      group: "Content",
      weight: 6,
      status: inHeading ? "good" : "ok",
      label: inHeading ? "Focus keyword is used in a heading" : "Focus keyword is not in any H1–H3 heading",
      tip: inHeading ? undefined : "Use it in your main heading or a subheading.",
    });
  }

  add({
    id: "words",
    group: "Content",
    weight: 8,
    status: c.words >= 300 ? "good" : c.words >= 150 ? "ok" : "bad",
    label: `Content length: ${c.words} words`,
    tip: c.words < 300 ? "Pages with 300+ words of useful text usually rank better." : undefined,
  });

  if (kw && c.words > 0) {
    const firstPart = c.text.split(" ").slice(0, Math.max(40, Math.round(c.words * 0.1))).join(" ");
    add({
      id: "intro-kw",
      group: "Content",
      weight: 4,
      status: includesKeyword(firstPart, kw) ? "good" : "ok",
      label: includesKeyword(firstPart, kw) ? "Focus keyword appears early in the content" : "Focus keyword doesn't appear early in the content",
      tip: includesKeyword(firstPart, kw) ? undefined : "Mention it in the first paragraph.",
    });

    const n = countKeyword(c.text, kw);
    const density = (n * kw.split(/\s+/).length * 100) / Math.max(1, c.words);
    add({
      id: "density",
      group: "Content",
      weight: 5,
      status: n === 0 ? "bad" : density <= 3 ? (density >= 0.5 ? "good" : "ok") : "ok",
      label: `Keyword used ${n}× (${density.toFixed(1)}% density)`,
      tip: n === 0 ? "The keyword isn't in the page text." : density < 0.5 ? "Use it a few more times naturally." : density > 3 ? "Looks over-used — keep it natural." : undefined,
    });
  }

  if (c.images.length) {
    const missing = c.images.filter((i) => !i.alt.trim()).length;
    add({
      id: "alt",
      group: "Content",
      weight: 5,
      status: missing === 0 ? "good" : missing < c.images.length ? "ok" : "bad",
      label: missing === 0 ? `All ${c.images.length} images have alt text` : `${missing} of ${c.images.length} images missing alt text`,
      tip: missing ? "Describe each image — helps Google Images and accessibility." : undefined,
    });
  }

  add({
    id: "internal",
    group: "Content",
    weight: 4,
    status: c.internalLinks > 0 ? "good" : "ok",
    label: c.internalLinks > 0 ? `${c.internalLinks} internal link${c.internalLinks > 1 ? "s" : ""}` : "No internal links",
    tip: c.internalLinks ? undefined : "Link to related pages (services, booking, locations).",
  });

  // ── Social & technical ──
  add({
    id: "index",
    group: "Social & technical",
    weight: 6,
    status: f.isNoIndex ? "bad" : "good",
    label: f.isNoIndex ? "Page is hidden from search engines (noindex)" : "Page can be indexed by search engines",
    tip: f.isNoIndex ? "Turn off “noindex” in Advanced if this page should rank." : undefined,
  });

  add({
    id: "og-image",
    group: "Social & technical",
    weight: 5,
    status: f.ogImage.trim() ? "good" : "ok",
    label: f.ogImage.trim() ? "Social share image is set" : "No social share image",
    tip: f.ogImage.trim() ? undefined : "Add a 1200×630 image so links look great on Facebook, WhatsApp and X.",
  });

  const schema = isValidJson(f.schemaMarkup);
  add({
    id: "schema",
    group: "Social & technical",
    weight: 4,
    status: !f.schemaMarkup.trim() ? "ok" : schema.ok ? "good" : "bad",
    label: !f.schemaMarkup.trim() ? "No structured data (schema)" : schema.ok ? "Structured data is valid JSON" : "Structured data has a JSON error",
    tip: !f.schemaMarkup.trim() ? "Use the Schema tab to add Local Business / FAQ schema in one click." : schema.ok ? undefined : schema.error,
  });

  {
    const hints = canonicalHints(f.canonicalUrl, publicPath, { noindex: f.isNoIndex });
    const err = hints.find((h) => h.level === "error");
    const warn = hints.find((h) => h.level === "warn");
    const other = !f.canonicalUrl.trim() ? null : hints.find((h) => h.level === "info");
    add({
      id: "canonical",
      group: "Social & technical",
      weight: 4,
      // pointing at another page is allowed, but it stops this page ranking — flag it
      status: err ? "bad" : warn || other ? "ok" : "good",
      label: err
        ? "Canonical URL is invalid"
        : warn
          ? "Canonical URL needs attention"
          : !f.canonicalUrl.trim()
            ? "Canonical URL: this page's own URL"
            : other
              ? "Canonical points to a different page"
              : "Canonical URL is set correctly",
      tip: (err ?? warn ?? other)?.text,
    });
  }

  const scored = checks.filter((c) => c.weight > 0);
  const total = scored.reduce((a, c) => a + c.weight, 0);
  const got = scored.reduce((a, c) => a + (c.status === "good" ? c.weight : c.status === "ok" ? c.weight * 0.5 : 0), 0);
  const score = total ? Math.round((got / total) * 100) : 0;
  return { score, checks };
}
