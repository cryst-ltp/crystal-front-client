/**
 * Dynamic Page Route
 * Renders pages created with Puck editor
 */

import { notFound } from "next/navigation";
import { PuckRenderer } from "@/components/puck/PuckRenderer";
import { pagesApi } from "@/lib/api/endpoints";
import { PuckData } from "@/lib/puck/types";
import type { Metadata } from "next";
import { absoluteUrl, resolvePublicPath } from "@/lib/seo/canonical";
import { sitesApi } from "@/lib/api/endpoints/sites";
import PageDataLayer from "@/components/analytics/PageDataLayer";

async function getLocationsForCanonical() {
  try {
    return (await sitesApi.getSites()).data?.locations ?? [];
  } catch {
    return [];
  }
}

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

// Generate metadata for SEO
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  try {
    const resolvedParams = await params;
    const slug = resolvedParams.slug.join("/");
    const response = await pagesApi.getPageBySlug(slug);
    const page = response.data.page;

    return {
      title: page.seo?.title || page.title,
      description: page.seo?.description || page.excerpt,
      keywords: page.seo?.keywords,
      // Point at the page's main public URL, not the /locations/ duplicate
      alternates: { canonical: absoluteUrl(resolvePublicPath(String(slug), await getLocationsForCanonical())) },
      openGraph: {
        title: page.social?.og_title || page.title,
        description: page.social?.og_description || page.excerpt,
        images: page.social?.og_image_url ? [{ url: page.social.og_image_url }] : undefined,
      },
      twitter: {
        title: page.social?.twitter_title || page.title,
        description: page.social?.twitter_description || page.excerpt,
        images: page.social?.twitter_image_url ? [page.social.twitter_image_url] : undefined,
      },
    };
  } catch {
    return {
      title: "Page Not Found",
    };
  }
}

// Fetch page data
async function getPageData(slug: string) {
  const url = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
  console.log(`[DynamicPage] Fetching slug '${slug}' from: ${url}`);

  try {
    const response = await pagesApi.getPageBySlug(slug);

    // Handle { data: { page } } or direct { page }
    let page = response.data?.page;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (!page && (response.data as any)?.data?.page) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      page = (response.data as any).data.page;
    }

    if (page) {
      // Only show published pages unless in development
      if (page.status === "published" || process.env.NODE_ENV === 'development') {
        console.log(`[DynamicPage] Found page: ${page.title} (Status: ${page.status})`);
        return page;
      }
      console.warn(`[DynamicPage] Page '${slug}' found but status is ${page.status}.`);
    } else {
      console.warn(`[DynamicPage] Page '${slug}' not found in successful response.`);
    }
  } catch (error: any) {
    console.error(`[DynamicPage] Error fetching page '${slug}':`, error.message || error);
  }
  return null;
}

export default async function DynamicPage({ params }: PageProps) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug.join("/");
  const page = await getPageData(slug);

  if (!page) {
    notFound();
  }

  // Parse Puck content
  let puckData: PuckData | null = null;
  try {
    puckData = typeof page.content === "string" ? JSON.parse(page.content) : page.content;
  } catch {
    puckData = null;
  }

  return (
    <div className="min-h-screen">
      <PageDataLayer
        page_type="landing_page"
        page_id={page.id}
        page_template="cms"
        content_type="page"
        breadcrumb={["Home", "Locations", page.title]}
      />
      {puckData && puckData.content && puckData.content.length > 0 ? (
        <PuckRenderer data={puckData} />
      ) : (
        <div className="container mx-auto px-4 py-16">
          <h1 className="text-4xl font-black text-gray-900 mb-4">{page.title}</h1>
          <div className="prose prose-lg max-w-none">
            <p className="text-gray-600">{page.excerpt}</p>
          </div>
        </div>
      )}
    </div>
  );
}
