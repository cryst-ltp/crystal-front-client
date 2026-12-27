import type { Metadata } from "next";
import PageDataLayer from "@/components/analytics/PageDataLayer";

export const metadata: Metadata = {
  title: "My Account | Crystal Valet Car Valeting",
  description: "Manage your Crystal Valet bookings and account details.",
  alternates: { canonical: "/user-dashboard" },
};

export default function UserDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageDataLayer page_type="account_dashboard" page_template="app" content_type="account" breadcrumb={["Home", "My Account"]} />
      {children}
    </>
  );
}
