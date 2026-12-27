import { cache } from "react";
import { notFound } from "next/navigation";
import { pagesApi } from "@/lib/api/endpoints";
import { sitesApi } from "@/lib/api/endpoints/sites";
import apiClient from "@/lib/api/client";
import { PuckRenderer } from "@/components/puck/PuckRenderer";
import LocationPage from "@/app/(public)/locations/[location]/page";
import { buildPageMetadata, getPageSchemas } from "@/lib/seo/pageMeta";
import type { LocationWithPages } from "@/lib/redux/api/locationsApi";
import type { Metadata } from "next";
import PageDataLayer from "@/components/analytics/PageDataLayer";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// ── Data (cached per request, so metadata + page share one fetch) ────────────

const getSites = cache(async () => {
  try {
    return (await sitesApi.getSites()).data?.locations ?? [];
  } catch {
    return [];
  }
});

async function getLocationByPrefix(slug: string) {
  const locations = await getSites();
  return locations.find((l) => l.url_prefix.toLowerCase() === slug.toLowerCase()) ?? null;
}

async function isLocationSiteSlug(slug: string) {
  const locations = await getSites();
  return locations.some((l) => l.sites.some((s) => s.slug.toLowerCase() === slug.toLowerCase()));
}

/**
 * The custom Puck page built for a location (source "location", slug = url_prefix).
 * Loaded on the server so the custom design is in the first HTML response —
 * no flash of the default location layout, and fully crawlable.
 */
const getLocationPuckPage = cache(async (prefix: string) => {
  try {
    const list = await apiClient.get<LocationWithPages[]>("/locations/pages");
    const entry = list.data?.find((e) => e.url_prefix.toLowerCase() === prefix.toLowerCase());
    const parent = entry?.pages.find((p) => p.slug.toLowerCase() === prefix.toLowerCase());
    if (!parent) return null;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = await apiClient.get<{ page: any }>(`/pages/${parent.id}`);
    const page = res.data?.page;
    if (!page || page.source !== "location" || !page.content) return null;
    if (page.status && page.status !== "published") return null;
    return page;
  } catch {
    return null;
  }
});

const getPage = cache(async (slug: string) => {
  try {
    return (await pagesApi.getPageBySlug(slug)).data?.page ?? null;
  } catch {
    return null;
  }
});

// ── Metadata ─────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    const location = await getLocationByPrefix(slug);
    if (location) {
      const path = `/${location.url_prefix}`;
      const puckPage = await getLocationPuckPage(location.url_prefix);
      if (puckPage) return buildPageMetadata(puckPage, path, location.name);
      return { title: location.name, alternates: { canonical: path } };
    }
    if (await isLocationSiteSlug(slug)) {
      return { title: "Page Not Found" };
    }

    const page = await getPage(slug);
    if (!page) return {};
    return buildPageMetadata(page, `/${slug}`);
  } catch (error) {
    console.error("Metadata generation error:", error);
    return {};
  }
}

// ── Page ─────────────────────────────────────────────────────────────────────

function Schemas({ schemas }: { schemas: string[] }) {
  return (
    <>
      {schemas.map((json, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
      ))}
    </>
  );
}

export default async function DynamicPage({ params }: PageProps) {
  const { slug } = await params;

  const location = await getLocationByPrefix(slug);
  if (location) {
    const puckPage = await getLocationPuckPage(location.url_prefix);
    if (puckPage) {
      return (
        <>
          <PageDataLayer
            page_type="location"
            page_id={puckPage.id}
            page_template="cms"
            content_type="location"
            page_category={location.name}
            breadcrumb={["Home", "Locations", location.name]}
            location={{ location_id: String(location.id), location_name: location.name, location_slug: location.url_prefix }}
          />
          <Schemas schemas={getPageSchemas(puckPage)} />
          <PuckRenderer data={puckPage.content} />
        </>
      );
    }
    // No custom page → standard location layout
    return <LocationPage locationSlug={location.url_prefix} skipCustomPage />;
  }

  if (await isLocationSiteSlug(slug)) {
    notFound();
  }

  const page = await getPage(slug);
  if (!page || page.status !== "published") {
    notFound();
  }

  return (
    <>
      <PageDataLayer
        page_type="landing_page"
        page_id={page.id}
        page_template="cms"
        content_type="page"
        breadcrumb={["Home", page.title]}
      />
      <Schemas schemas={getPageSchemas(page)} />
      <PuckRenderer data={page.content} />
    </>
  );
}
