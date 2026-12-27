export const siteConfig = {
  name: "Crystal Valet",
  description: "Car Valeting Ireland | Car Wash Specialists",
  url: process.env.NEXT_PUBLIC_SITE_URL || "https://crystalvalet.ie",
  api: {
    baseUrl: process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1",
  },
  links: {
    terms: "/terms",
    privacy: "/privacy",
    contact: "/contact-us",
    about: "/about-us",
  },
  social: {
    facebook: "",
    twitter: "",
    instagram: "",
    linkedin: "",
  },
  contact: {
    phone: "0 (550) 680-34-12",
    email: "info@example.com",
    address: "Car Washing Point, 1353 Locust St, Kansas City, MO 64106",
  },
};

export type SiteConfig = typeof siteConfig;
