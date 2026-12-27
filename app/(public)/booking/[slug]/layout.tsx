import type { Metadata } from "next";

interface LayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: LayoutProps): Promise<Metadata> {
  const { slug } = await params;

  return {
    title: "Book a Car Wash or Valet Online | Crystal Valet",
    description: "Book your car valeting appointment online. Quick, easy, and convenient.",
    alternates: { canonical: `/booking/${slug}` },
  };
}

export default function BookingSlugLayout({ children }: LayoutProps) {
  return <>{children}</>;
}
