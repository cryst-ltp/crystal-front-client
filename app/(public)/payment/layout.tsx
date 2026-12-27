import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Secure Payment | Crystal Valet Car Valeting",
  description: "Track the status of your Crystal Valet order.",
  alternates: { canonical: "/payment" },
};

export default function PaymentLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
