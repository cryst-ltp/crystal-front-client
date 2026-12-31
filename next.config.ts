import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Next.js streams <title>, canonical and other metadata into <body> for
  // user agents it doesn't recognise as bots. SEO crawlers that use a browser
  // UA (Screaming Frog, Ahrefs, JS-rendering crawlers) then report
  // "Title / Canonical outside <head>". Matching every UA makes metadata
  // always render inside <head>.
  htmlLimitedBots: /.*/,
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'alpha.crystalvalet.ie',
      },
    ],
  },
  // Old URLs that are still linked from content → their current pages
  async redirects() {
    return [
      {
        source: "/locations/car-valeting-dublin/ilac-shopping-centre-dublin-1",
        destination: "/car-valeting-dublin/ilac-shopping-centre-dublin-1",
        permanent: true,
      },
      {
        // Site was renamed in the Sites API; old slug is still linked from the Galway page
        source: "/car-valeting-galway/walshs-terrace-woodquay",
        destination: "/car-valeting-galway/woodquay-service-station",
        permanent: true,
      },
    ];
  },
  // Apple Pay domain verification. Runs after filesystem checks, so a real file
  // at public/.well-known/... takes precedence over the route handler.
  async rewrites() {
    return [
      {
        source: "/.well-known/apple-developer-merchantid-domain-association",
        destination: "/api/apple-pay-domain-association",
      },
      {
        source: "/.well-known/apple-developer-merchantid-domain-association.txt",
        destination: "/api/apple-pay-domain-association",
      },
    ];
  },
};

export default nextConfig;
