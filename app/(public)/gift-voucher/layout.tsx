import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Car Valeting Gift Vouchers | Crystal Valet",
  description: "Buy a Crystal Valet gift voucher online. The perfect gift for any car owner.",
  alternates: { canonical: "/gift-voucher" },
};

export default function GiftVoucherLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
