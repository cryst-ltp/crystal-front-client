import { cache } from "react";
import { notFound } from "next/navigation";
import { pagesApi } from "@/lib/api/endpoints";
import { sitesApi } from "@/lib/api/endpoints/sites";
import { PuckRenderer } from "@/components/puck/PuckRenderer";
import type { Metadata } from "next";
import { buildPageMetadata, getPageSchemas } from "@/lib/seo/pageMeta";
import PageDataLayer from "@/components/analytics/PageDataLayer";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string; subSite: string }>;
}

// Cached per request: metadata, page lookup and the Data Layer share one /sites call.
const findSite = cache(async (slug: string, subSite: string) => {
  try {
    const response = await sitesApi.getSites();
    const location = response.data?.locations?.find(
      (entry) => entry.url_prefix.toLowerCase() === slug.toLowerCase()
    );
    const site = location?.sites.find(
      (entry) => entry.slug.toLowerCase() === subSite.toLowerCase()
    );
    return location && site ? { location, site } : null;
  } catch {
    return null;
  }
});

async function findPage(slug: string, subSite: string) {
  if (!(await findSite(slug, subSite))) return null;

  // Location menu URLs are /{location-prefix}/{site-slug}. Prefer a
  // location-specific page, then use the existing page for that verified site.
  try {
    const response = await pagesApi.getPageBySlug(`${slug}/${subSite}`);
    const page = response.data?.page;
    if (page) return page;
  } catch {}

  try {
    const response = await pagesApi.getPageBySlug(subSite);
    const page = response.data?.page;
    if (page) return page;
  } catch {}

  return null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug, subSite } = await params;
  try {
    const page = await findPage(slug, subSite);
    if (!page) return {};
    return buildPageMetadata(page, `/${slug}/${subSite}`);
  } catch (error) {
    console.error("Metadata generation error:", error);
    return {};
  }
}

export default async function SubSitePage({ params }: PageProps) {
  const { slug, subSite } = await params;

  const [page, found] = await Promise.all([findPage(slug, subSite), findSite(slug, subSite)]);

  if (!page || page.status !== "published") {
    notFound();
  }

  return (
    <>
      <PageDataLayer
        page_type="site"
        page_id={page.id}
        page_template="cms"
        content_type="site"
        page_category={found?.location.name}
        breadcrumb={["Home", found?.location.name ?? slug, found?.site.name ?? page.title]}
        site={
          found
            ? {
                site_id: String(found.site.id),
                site_name: found.site.name,
                site_slug: found.site.slug,
                location_name: found.location.name,
              }
            : undefined
        }
      />
      {getPageSchemas(page).map((json, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      ))}
      <PuckRenderer data={page.content} />
    </>
  );
}
