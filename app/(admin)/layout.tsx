import type { Metadata } from "next";
import { Barlow_Semi_Condensed } from 'next/font/google';
import "../globals.css";
import PageDataLayer from "@/components/analytics/PageDataLayer";

const barlow = Barlow_Semi_Condensed({
    subsets: ['latin'],
    weight: ['100', '200', '300', '400', '500', '600', '700'],
    style: ['normal', 'italic'],
    variable: '--font-barlow',
    display: 'swap',
});

export const metadata: Metadata = {
    title: "Admin | Crystal Valet",
    description: "Admin Panel",
};

export default function AdminRootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <div className={`${barlow.variable} antialiased bg-gray-100`}>
            <PageDataLayer page_type="admin" page_template="admin" content_type="admin" />
            {children}
        </div>
    );
}
