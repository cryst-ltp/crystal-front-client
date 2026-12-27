/**
 * SEO for fixed routes that render a CMS page (about-us, contact-us, …).
 * The page builder's SEO fields win; the route's hand-written metadata is the
 * fallback for anything the editor left empty.
 */

import { cache } from "react";
import type { Metadata } from "next";
import { pagesApi } from "@/lib/api/endpoints";
import { buildPageMetadata, getPageSchemas } from "@/lib/seo/pageMeta";
import { absoluteUrl } from "@/lib/seo/canonical";

export const getCmsPage = cache(async (slug: string) => {
  try {
    return (await pagesApi.getPageBySlug(slug)).data?.page ?? null;
  } catch {
    return null;
  }
});

const filled = (v: unknown) => typeof v === "string" && v.trim() !== "";

export async function cmsPageMetadata(slug: string, path: string, fallback: Metadata): Promise<Metadata> {
  const page = await getCmsPage(slug);
  const canonicalOnly = { ...fallback, alternates: { ...(fallback.alternates ?? {}), canonical: absoluteUrl(path) } };
  if (!page || page.status !== "published") return canonicalOnly;

  const built = buildPageMetadata(page, path, typeof fallback.title === "string" ? fallback.title : undefined);
  const seo = page.seo ?? {};

  return {
    ...fallback,
    ...built,
    // Editor's SEO title/description if set, otherwise the route's descriptive defaults
    title: filled(seo.title) ? built.title : (fallback.title ?? built.title),
    description: filled(seo.description) ? built.description : (fallback.description ?? built.description),
    keywords: filled(seo.keywords) ? built.keywords : (fallback.keywords ?? built.keywords),
    openGraph: {
      ...(built.openGraph ?? {}),
      title: page.social?.og_title || (filled(seo.title) ? built.title : fallback.title) || undefined,
      description:
        page.social?.og_description || (filled(seo.description) ? built.description : fallback.description) || undefined,
    } as Metadata["openGraph"],
  };
}

/** JSON-LD saved in the builder for a CMS page. */
export async function CmsPageSchemas({ slug }: { slug: string }) {
  const page = await getCmsPage(slug);
  if (!page) return null;
  return (
    <>
      {getPageSchemas(page).map((json, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      ))}
    </>
  );
}
