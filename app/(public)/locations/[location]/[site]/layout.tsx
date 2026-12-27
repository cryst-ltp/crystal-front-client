import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/seo/canonical";

const formatSlug = (s: string) =>
  s
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ location: string; site: string }>;
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { location, site } = await params;

  return {
    title: `Valeting at ${formatSlug(site)} | Crystal Valet`,
    description: `Book professional car valeting at Crystal Valet's ${formatSlug(site)} centre.`,
    // Main URL for a site is /{location}/{site}; /locations/... is a duplicate
    alternates: { canonical: absoluteUrl(`/${location}/${site}`) },
  };
}

export default function LocationSiteLayout({ children }: LayoutProps) {
  return <>{children}</>;
}
