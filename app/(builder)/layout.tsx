/**
 * Builder Layout
 * Minimal layout without header/footer for Puck builder pages
 * Includes Puck-specific styles
 */

import type { Metadata } from "next";
import { Barlow_Semi_Condensed } from 'next/font/google';
import "../globals.css";
import PageDataLayer from "@/components/analytics/PageDataLayer";
import "@measured/puck/puck.css";
import "ckeditor5/ckeditor5.css";
import "@/components/puck/editor/builder.css";

const barlow = Barlow_Semi_Condensed({
  subsets: ['latin'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  style: ['normal', 'italic'],
  variable: '--font-barlow',
  display: 'swap',
  preload: false,
});

export const metadata: Metadata = {
  title: "Builder | Crystal Valet",
  description: "Page Builder",
};

export default function BuilderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className={barlow.variable}>
      <style dangerouslySetInnerHTML={{
        __html: `
        /* Puck Editor Base Styles */
        [data-puck] {
          font-family: system-ui, -apple-system, sans-serif;
        }
        [data-puck] * {
          box-sizing: border-box;
        }
      `}} />
      <div className={`${barlow.variable} antialiased bg-gray-100`} style={{ margin: 0, padding: 0 }}>
        <PageDataLayer page_type="admin" page_template="builder" content_type="admin" />
        {children}
      </div>
    </div>
  );
}
