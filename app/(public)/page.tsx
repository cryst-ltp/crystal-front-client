/**
 * Home Page
 * Can be edited with Puck editor
 */

import { PuckRenderer } from "@/components/puck/PuckRenderer";
import { pagesApi } from "@/lib/api/endpoints";
import { PuckData } from "@/lib/puck/types";
import type { Metadata } from "next";
import { buildPageMetadata, getPageSchemas } from "@/lib/seo/pageMeta";
import Link from "next/link";
import PageDataLayer from "@/components/analytics/PageDataLayer";

export const dynamic = "force-dynamic";

// Dynamic metadata from Puck
export async function generateMetadata(): Promise<Metadata> {
  const page = await getHomePageData();

  if (!page) {
    return {
      title: "Crystal Valet | Car Valeting Ireland",
      description: "Professional car valeting and detailing services in Ireland.",
      alternates: { canonical: "/" },
    };
  }

  // Same SEO pipeline as every other CMS page (seo + social + canonical + robots)
  const meta = buildPageMetadata(page, "/", "Crystal Valet | Car Valeting Ireland");
  return {
    ...meta,
    description: meta.description || "Professional car valeting and detailing services in Ireland.",
  };
}

// Fetch home page data (slug = "home")
async function getHomePageData() {
  const url =
    process.env.NEXT_PUBLIC_API_URL || "https://crystalvalet.test/api/v1";

  console.log(`[Home] Fetching page 'home' from: ${url}/pages/home`);

  try {
    const response = await pagesApi.getPageBySlug("home");

    // Log response structure for debugging
    console.log(
      "[Home] Raw API Response:",
      JSON.stringify(response).substring(0, 300) + "...",
    );

    // Support multiple formats: { data: { page } } OR { data: { data: { page } } }
    let page = response.data?.page;

    // Extract page from common wrapped formats
    if (!page && (response as any).data?.data?.page) {
      page = (response as any).data.data.page;
    }
    if (!page && (response as any).page) {
      page = (response as any).page;
    }

    if (page) {
      console.log(
        `[Home] Found page SUCCESS: ID=${page.id}, Status=${page.status}`,
      );
      return page;
    }

    console.error(
      "[Home] Fetched but page object missing in:",
      JSON.stringify(response).substring(0, 300),
    );
  } catch (error: any) {
    console.error("[Home] CRITICAL FETCH ERROR:", error.message || error);
    if (error.response) {
      console.error("[Home] Status:", error.response.status);
      console.error("[Home] Error Data:", JSON.stringify(error.response.data));
    }
  }

  return null;
}

export default async function HomePage() {
  const page = await getHomePageData();

  // If we have content from API, render it
  if (page) {
    const isPublished = page.status === "published";

    let puckData: PuckData | null = null;
    try {
      if (typeof page.content === "string") {
        puckData = JSON.parse(page.content);
      } else {
        puckData = page.content as any;
      }
    } catch (e) {
      console.error("[Home] JSON PARSE ERROR for content:", e);
      puckData = null;
    }

    if (puckData && puckData.content && puckData.content.length > 0) {
      // In development, show even if not published to help debugging
      if (isPublished || process.env.NODE_ENV === "development") {
        console.log(
          `[Home] Rendering Puck data with ${puckData.content.length} components.`,
        );

        return (
          <>
            <PageDataLayer page_type="home" page_id={page.id} page_template="cms" content_type="page" breadcrumb={["Home"]} />
            {getPageSchemas(page).map((json, i) => (
              <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: json }} />
            ))}

            <PuckRenderer data={puckData} />
          </>
        );
      }
    }

    // Debug info in dev mode
    if (process.env.NODE_ENV === "development") {
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-8">
          <div className="max-w-2xl w-full bg-white rounded-3xl shadow-2xl p-10 border-2 border-dashed border-red-200">
            <h1 className="text-3xl font-black text-gray-900 mb-6 flex items-center">
              <span className="w-12 h-12 bg-red-100 text-red-600 rounded-2xl flex items-center justify-center mr-4">
                ⚙️
              </span>
              HomePage Debugger
            </h1>
            <div className="space-y-4 text-gray-600 mb-8">
              <p className="flex justify-between border-b pb-2">
                <span className="font-bold">Page Found:</span>{" "}
                <span className="text-green-600 font-mono">
                  {page.title} (ID: {page.id})
                </span>
              </p>
              <p className="flex justify-between border-b pb-2">
                <span className="font-bold">Status:</span>{" "}
                <span className="text-blue-600 font-mono">{page.status}</span>
              </p>
              <p className="flex justify-between border-b pb-2">
                <span className="font-bold">Puck Content:</span>{" "}
                <span>
                  {puckData
                    ? `${puckData.content.length} blocks found`
                    : "Missing or invalid"}
                </span>
              </p>
              {puckData && puckData.content.length === 0 && (
                <p className="text-red-500 font-bold bg-red-50 p-4 rounded-xl">
                  ⚠️ Warning: The page has no blocks added. Please add
                  components in the Puck Editor.
                </p>
              )}
            </div>
            <Link
              href="/builder?page=1"
              className="block w-full text-center bg-red-600 hover:bg-red-700 text-white font-black py-4 rounded-2xl transition-all shadow-lg hover:shadow-red-200"
            >
              OPEN IN PAGE BUILDER
            </Link>
          </div>
        </div>
      );
    }
  }

  // Final confirmation log
  console.log("[Home] Moving to Static Fallback Content.");

  const reasons = [
    {
      id: 1,
      title: "API থেকে page data আসেনি",
      detail: (
        <>
          <code>pagesApi.getPageBySlug("home")</code> call fail করেছে অথবা
          response-এ <code>page</code> object পাওয়া যায়নি।
        </>
      ),
    },
    {
      id: 2,
      title: 'Page status "published" না',
      detail: (
        <>
          Page পাওয়া গেছে কিন্তু production-এ{" "}
          <code>status !== "published"</code> হওয়ায় render হচ্ছে না।
        </>
      ),
    },
    {
      id: 3,
      title: "Puck content empty বা invalid JSON",
      detail: (
        <>
          <code>page.content</code> parse করা যায়নি, অথবা{" "}
          <code>puckData.content.length === 0</code> — Page Builder-এ কোনো block
          add করা হয়নি।
        </>
      ),
    },
  ];

  // Default home page content (fallback)
  return (
    <>
    <PageDataLayer page_type="home" page_template="fallback" content_type="page" breadcrumb={["Home"]} />
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-xl rounded-2xl border border-yellow-300 bg-yellow-50 p-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-5">
          <svg
            className="w-5 h-5 text-yellow-600 flex-shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
          >
            <path d="M12 2L2 20h20L12 2z" />
            <line x1="12" y1="9" x2="12" y2="14" />
            <circle cx="12" cy="17" r="0.8" fill="currentColor" stroke="none" />
          </svg>
          <p className="text-sm font-semibold text-yellow-800">
            Default fallback design দেখাচ্ছে — সম্ভাব্য কারণসমূহ
          </p>
        </div>

        {/* Reason list */}
        <div className="flex flex-col gap-3">
          {reasons.map(({ id, title, detail }) => (
            <div
              key={id}
              className="flex gap-3 items-start rounded-xl border border-yellow-200 bg-white px-4 py-3"
            >
              <span className="mt-0.5 flex-shrink-0 rounded bg-yellow-100 px-2 py-0.5 text-xs font-semibold text-yellow-700">
                {id}
              </span>
              <div>
                <p className="text-sm font-semibold text-gray-900 mb-0.5">
                  {title}
                </p>
                <p className="text-xs text-gray-500 leading-relaxed [&_code]:bg-gray-100 [&_code]:px-1 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs">
                  {detail}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer hint */}
        <div className="mt-5 border-t border-yellow-200 pt-4">
          <p className="text-xs text-yellow-700">
            Server logs-এ{" "}
            <code className="bg-yellow-100 px-1 py-0.5 rounded text-yellow-800">
              [Home]
            </code>{" "}
            prefix দিয়ে console error দেখুন — কোন step-এ fail হয়েছে সেটা
            সেখানে পাওয়া যাবে।
          </p>
        </div>
      </div>
    </div>
    </>
  );
}
