/**
 * Booking Page
 * Can be edited with Puck editor
 */

import { PuckRenderer } from "@/components/puck/PuckRenderer";
import { pagesApi } from "@/lib/api/endpoints";
import { PuckData } from "@/lib/puck/types";
import type { Metadata } from "next";
import { cmsPageMetadata, CmsPageSchemas } from "@/lib/seo/cmsMeta";
import PageDataLayer from "@/components/analytics/PageDataLayer";
import Link from "next/link";

const fallbackMetadata: Metadata = {
  title: "Book a Car Wash or Valet Online | Crystal Valet",
  description: "Book your car valeting appointment online. Quick, easy, and convenient.",
  alternates: { canonical: "/booking" },
};

// SEO saved in the page builder wins; the values above are the fallback.
export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata("booking", "/booking", fallbackMetadata);
}

async function getPageData() {
  try {
    const response = await pagesApi.getPageBySlug("booking");
    const page = response.data.page;
    
    if (page.status === "published") {
      return page;
    }
  } catch {
    // Page not found in API
  }
  
  return null;
}

export default async function BookingPage() {
  const page = await getPageData();

  if (page) {
    let puckData: PuckData | null = null;
    try {
      puckData = typeof page.content === "string" ? JSON.parse(page.content) : page.content;
    } catch {
      puckData = null;
    }

    if (puckData && puckData.content && puckData.content.length > 0) {
      return (
        <>
          <PageDataLayer page_type="booking" page_id={page.id} page_template="cms" content_type="page" breadcrumb={["Home", "Booking"]} />
          <CmsPageSchemas slug="booking" />
          <PuckRenderer data={puckData} />
        </>
      );
    }
  }

  // Default fallback - redirect to booking system
  return (
    <>
      <PageDataLayer page_type="booking" page_template="fallback" content_type="page" breadcrumb={["Home", "Booking"]} />
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Book Your Appointment</h1>
        <p className="text-lg text-gray-700 mb-8">
          Select your location and service to get started.
        </p>
        <Link
          href="/locations"
          className="inline-block px-8 py-4 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg transition-colors"
        >
          Choose Location
        </Link>
      </div>
    </div>
    </>
  );
}
