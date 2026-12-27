import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gift Voucher Payment Failed | Crystal Valet",
  description: "Your Crystal Valet gift voucher payment could not be processed.",
  alternates: { canonical: "/voucher/payment/failed" },
  robots: { index: false },
};

export default function GiftVoucherPaymentFailedLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
