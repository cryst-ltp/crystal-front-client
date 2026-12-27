import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payment Failed | Crystal Valet",
  description: "Your Crystal Valet payment could not be processed.",
  alternates: { canonical: "/payment/failed" },
};

export default function PaymentFailedLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
