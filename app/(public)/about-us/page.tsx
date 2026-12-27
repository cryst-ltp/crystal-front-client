/**
 * About Us Page
 * Dynamically rendered via Puck editor when published content exists.
 * Falls back to the full rich static design otherwise.
 */

import React from 'react'
import Link from 'next/link'
import { Rocket, Users, MapPin, Star } from 'lucide-react'
// import PageHero from '../components/Breadcrumbs'
import { PuckRenderer } from "@/components/puck/PuckRenderer"
import { pagesApi } from "@/lib/api/endpoints"
import { PuckData } from "@/lib/puck/types"
import type { Metadata } from "next"

import { cmsPageMetadata, CmsPageSchemas } from "@/lib/seo/cmsMeta";
import PageDataLayer from "@/components/analytics/PageDataLayer";
const fallbackMetadata: Metadata = {
  title: "About Us | Crystal Valet Car Valeting Ireland",
  description: "Learn about Crystal Valet's journey from 2006 to becoming Ireland's leading car valeting service.",
  alternates: { canonical: "/about-us" },
}

// SEO saved in the page builder wins; the values above are the fallback.
export async function generateMetadata(): Promise<Metadata> {
  return cmsPageMetadata("about-us", "/about-us", fallbackMetadata);
}

async function getPageData() {
  try {
    const response = await pagesApi.getPageBySlug("about-us")
    const page = response.data.page

    if (page.status === "published") {
      return page
    }
  } catch {
    // Page not found in API — fall through to static content
  }

  return null
}

export default async function AboutPage() {
  const page = await getPageData()

  // If there is published Puck content, render it
  if (page) {
    let puckData: PuckData | null = null
    try {
      puckData =
        typeof page.content === "string"
          ? JSON.parse(page.content)
          : page.content
    } catch {
      puckData = null
    }

    if (puckData && puckData.content && puckData.content.length > 0) {
      return (
        <>
          <PageDataLayer page_type="about" page_id={page.id} page_template="cms" content_type="page" breadcrumb={["Home", "About Us"]} />
          <CmsPageSchemas slug="about-us" />
          <PuckRenderer data={puckData} />
        </>
      );
    }
  }

  // ── Fallback: full rich static design ──────────────────────────────────────

  const milestones = [
    {
      year: '2006',
      title: 'Foundation',
      description:
        'Crystal Valet Centres was founded with a vision to revolutionize car valeting services.',
      icon: Rocket,
    },
    {
      year: 'Phase 1',
      title: 'Empowering Teams',
      description:
        'Focus on training and empowering dedicated staff to become their own boss through franchising.',
      icon: Users,
    },
    {
      year: 'Phase 2',
      title: 'Nationwide Expansion',
      description:
        "Secured prestigious locations including Dublin Airport, St. Stephen's Green, and Merchant's Quay Cork.",
      icon: MapPin,
    },
    {
      year: 'Present',
      title: 'Industry Leaders',
      description:
        'Exclusive partnerships with Q-Park, APCOA, ParkRite, and premium brands like VW, Audi, and BMW Ireland.',
      icon: Star,
    },
  ]

  return (
    <>
      <PageDataLayer page_type="about" page_template="fallback" content_type="page" breadcrumb={["Home", "About Us"]} />
    <div className="bg-white">
      {/* Hero Section */}
    

      {/* Introduction Section */}
      <div className="max-w-7xl mx-auto px-4 py-16 sm:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
              Excellence Through Training &amp; Quality
            </h2>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                Crystal Valet Centres was founded in 2006 with a clear mission:
                to deliver exceptional car valeting services across Ireland. From
                our humble beginnings operating a handful of sites directly, we
                quickly recognized that the foundation of success lies in two
                critical elements — comprehensive training and unwavering quality
                control.
              </p>
              <p>
                This realization gave birth to Crystal Valet franchising, a
                revolutionary approach that would transform the industry and
                empower countless individuals to build their own success stories.
              </p>
            </div>
          </div>
          <div className="relative h-96 lg:h-full min-h-[400px] rounded-lg overflow-hidden shadow-2xl">
            <img
              src="/images/car_01.png"
              alt="Crystal Valet Team"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Journey Timeline */}
      <div className="bg-gray-50 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              Our Journey
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              From a single vision to a nationwide network of excellence
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {milestones.map((milestone, index) => (
              <div
                key={index}
                className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow duration-300"
              >
                <div className="text-primary font-bold text-lg mb-2">
                  {milestone.year}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {milestone.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {milestone.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Expansion Story */}
      <div className="max-w-7xl mx-auto px-4 py-16 sm:py-24">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="order-2 lg:order-1 relative h-96 lg:h-full min-h-[400px] rounded-lg overflow-hidden shadow-2xl">
            <img
              src="/images/card_01.png"
              alt="Nationwide Presence"
              className="absolute inset-0 w-full h-full object-cover"
            />
          </div>
          <div className="order-1 lg:order-2">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">
              Nationwide Excellence
            </h2>
            <div className="space-y-4 text-gray-700 leading-relaxed">
              <p>
                Our initial phase focused on empowering and training our
                dedicated staff, helping them transition from employees to
                successful franchise owners. This people-first approach became
                the cornerstone of our expansion strategy.
              </p>
              <p>
                As we grew, Crystal Valet secured prestigious addresses across
                Ireland, including Dublin Airport, St. Stephen&apos;s Green, and
                Merchant&apos;s Quay Cork. Our commitment to quality opened
                doors to exclusive partnerships with Q-Park, APCOA, and ParkRite
                car parks nationwide.
              </p>
              <p>
                Today, we proudly hold exclusive contracts with premium
                automotive brands including VW, Audi, and BMW Ireland, serving
                as their trusted partner for vehicle care and presentation.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  )
}