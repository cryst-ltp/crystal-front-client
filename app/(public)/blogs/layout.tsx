import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Car Care Blog & Valeting Tips | Crystal Valet",
  description: "Tips, news, and insights about car valeting and detailing from Crystal Valet.",
  alternates: { canonical: "/blogs" },
};

export default function BlogsLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
