import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gift Voucher Purchased | Crystal Valet",
  description: "Your Crystal Valet gift voucher purchase is complete.",
  alternates: { canonical: "/voucher/payment/success" },
  robots: { index: false },
};

export default function GiftVoucherPaymentSuccessLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
