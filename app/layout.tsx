import type { Metadata } from "next";
import Script from "next/script";
import StoreProvider from "./StoreProvider";
import { Toaster } from "react-hot-toast";
import { siteConfig } from "@/config/site";

/** true once GA4 is served by GTM (see docs/ANALYTICS_DATA_LAYER.md → Cut-over). */
const GA4_VIA_GTM = process.env.NEXT_PUBLIC_GA4_VIA_GTM === "true";

export const metadata: Metadata = {
    metadataBase: new URL(siteConfig.url),
    title: "Crystal Valet | Car Valeting Ireland | Car Wash Specialists",
    description: "Professional car valeting and detailing services in Ireland.",
    icons: {
        icon: "/images/favicon.png",
    },
    other: {
        "google-site-verification": "GdDQhx6M1XnHbJ0xLOmF5Fx7TWPhki2XJyPGGcL92T4",
    },
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
            <Script id="google-tag-manager" strategy="afterInteractive">
                {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','GTM-M3LP7VTM');`}
            </Script>
            {/*
              Legacy direct GA4 tag. Once the GA4 tags in GTM are published
              (docs/gtm/crystalvalet-gtm-container.json), set NEXT_PUBLIC_GA4_VIA_GTM=true
              in the same release — running both double-counts every page view.
            */}
            {!GA4_VIA_GTM && (
                <>
                    <Script id="google-analytics" src="https://www.googletagmanager.com/gtag/js?id=G-E5NK8PMXLL" strategy="afterInteractive" />
                    <Script id="gtag-config" strategy="afterInteractive">
                        {`window.dataLayer = window.dataLayer || [];
                        function gtag(){dataLayer.push(arguments);}
                        gtag('js', new Date());
                        gtag('config', 'G-E5NK8PMXLL');`}
                    </Script>
                </>
            )}
            <Script id="clarity-analytics" strategy="afterInteractive">
                {`(function(c,l,a,r,i,t,y){
                    c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};
                    t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;
                    y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);
                })(window, document, "clarity", "script", "xn6vevnq86");`}
            </Script>
            <body suppressHydrationWarning>
                <noscript>
                    <iframe src="https://www.googletagmanager.com/ns.html?id=GTM-M3LP7VTM"
                        height="0" width="0" style={{display:"none",visibility:"hidden"}} />
                </noscript>
                <StoreProvider>
                    {children}
                    <Toaster position="top-right" />
                </StoreProvider>
            </body>
        </html>
    );
}