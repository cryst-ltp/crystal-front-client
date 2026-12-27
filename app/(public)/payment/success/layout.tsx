import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Payment Successful | Crystal Valet",
  description: "Your Crystal Valet payment was successful.",
  alternates: { canonical: "/payment/success" },
};

export default function PaymentSuccessLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
