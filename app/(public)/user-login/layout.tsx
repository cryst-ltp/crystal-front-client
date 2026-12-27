import type { Metadata } from "next";
import PageDataLayer from "@/components/analytics/PageDataLayer";

export const metadata: Metadata = {
  title: "Customer Login | Crystal Valet Car Valeting",
  description: "Log in to your Crystal Valet account.",
  alternates: { canonical: "/user-login" },
};

export default function UserLoginLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PageDataLayer page_type="login" page_template="app" content_type="account" breadcrumb={["Home", "Login"]} />
      {children}
    </>
  );
}
