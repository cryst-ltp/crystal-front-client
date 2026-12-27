/**
 * Checkout Page
 * Can be edited with Puck editor
 */

import { PuckRenderer } from "@/components/puck/PuckRenderer";
import { pagesApi } from "@/lib/api/endpoints";
import { PuckData } from "@/lib/puck/types";
import type { Metadata } from "next";

import { cmsPageMetadata, CmsPageSchemas } from "@/lib/seo/cmsMeta";
import PageDataLayer from "@/components/analytics/PageDataLayer";
const fallbackMetadata: Metadata = {
  title: "Secure Checkout | Crystal Valet Car Valeting",
  description: "Complete your booking. Secure payment processing.",
  alternates: { canonical: "/checkout" },
};

// SEO saved in the page builder wins; the values above are the fallback.
export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata("checkout", "/checkout", fallbackMetadata);
}

async function getPageData() {
  try {
    const response = await pagesApi.getPageBySlug("checkout");
    const page = response.data.page;
    
    if (page.status === "published") {
      return page;
    }
  } catch {
    // Page not found in API
  }
  
  return null;
}

export default async function CheckoutPage() {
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
          <PageDataLayer page_type="landing_page" page_id={page.id} page_template="cms" content_type="page" breadcrumb={["Home", "Checkout"]} />
          <CmsPageSchemas slug="checkout" />
          <PuckRenderer data={puckData} />
        </>
      );
    }
  }

  // Default fallback
  return (
    <>
      <PageDataLayer page_type="landing_page" page_template="fallback" content_type="page" breadcrumb={["Home", "Checkout"]} />
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Checkout</h1>
        <p className="text-lg text-gray-700">
          Complete your order details and payment.
        </p>
      </div>
    </div>
    </>
  );
}
