import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/seo/canonical";

const formatSlug = (s: string) =>
  s
    .split("-")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ location: string }>;
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { location } = await params;

  return {
    title: `${formatSlug(location)} | Crystal Valet Locations`,
    description: `Find opening hours, address, and directions for the Crystal Valet centre at ${formatSlug(location)}.`,
    // Main URL for a location is /{location}; /locations/{location} is a duplicate
    alternates: { canonical: absoluteUrl(`/${location}`) },
  };
}

export default function LocationLayout({ children }: LayoutProps) {
  return <>{children}</>;
}
