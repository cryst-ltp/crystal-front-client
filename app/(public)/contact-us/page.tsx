/**
 * Contact Us Page
 * Can be edited with Puck editor
 */

import { PuckRenderer } from "@/components/puck/PuckRenderer";
import { pagesApi } from "@/lib/api/endpoints";
import { PuckData } from "@/lib/puck/types";
import type { Metadata } from "next";

import { cmsPageMetadata, CmsPageSchemas } from "@/lib/seo/cmsMeta";
import PageDataLayer from "@/components/analytics/PageDataLayer";
const fallbackMetadata: Metadata = {
  title: "Contact Us | Crystal Valet Car Valeting Ireland",
  description: "Get in touch with Crystal Valet. Phone, email, or visit us at our locations.",
  alternates: { canonical: "/contact-us" },
};

// SEO saved in the page builder wins; the values above are the fallback.
export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata("contact-us", "/contact-us", fallbackMetadata);
}

async function getPageData() {
  try {
    const response = await pagesApi.getPageBySlug("contact-us");
    const page = response.data.page;
    
    if (page.status === "published") {
      return page;
    }
  } catch {
    // Page not found in API
  }
  
  return null;
}

export default async function ContactPage() {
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
          <PageDataLayer page_type="contact" page_id={page.id} page_template="cms" content_type="page" breadcrumb={["Home", "Contact Us"]} />
          <CmsPageSchemas slug="contact-us" />
          <PuckRenderer data={puckData} />
        </>
      );
    }
  }

  // Default fallback
  return (
    <>
      <PageDataLayer page_type="contact" page_template="fallback" content_type="page" breadcrumb={["Home", "Contact Us"]} />
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-16">
        <h1 className="text-4xl font-bold text-gray-900 mb-8">Contact Us</h1>
        <p className="text-lg text-gray-700 mb-8">
          Get in touch with us. We're here to help!
        </p>
        <div className="bg-white rounded-lg shadow p-6">
          <p className="text-gray-600">
            Phone: <a href="tel:0818855855" className="text-red-600 font-semibold">0818 855 855</a>
          </p>
          <p className="text-gray-600 mt-2">
            Email: <a href="mailto:info@crystalvalet.ie" className="text-red-600 font-semibold">info@crystalvalet.ie</a>
          </p>
        </div>
      </div>
    </div>
    </>
  );
}
