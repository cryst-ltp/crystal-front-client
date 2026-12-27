import type { Metadata } from "next";
import PageDataLayer from "@/components/analytics/PageDataLayer";

export const metadata: Metadata = {
  title: "Delete Account | Crystal Valet",
  description: "Confirm deletion of your Crystal Valet customer account.",
  robots: { index: false, follow: false },
};

export default function DeleteAccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <PageDataLayer page_type="account_delete" page_template="app" content_type="account" breadcrumb={["Home", "My Account", "Delete Account"]} />
      {children}
    </>
  );
}
