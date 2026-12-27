/**
 * One-click JSON-LD schema templates for the SEO panel.
 * New schemas are merged with whatever is already there into a single
 * {"@context", "@graph": [...]} document.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

export type SchemaContext = {
  siteUrl: string;
  siteName: string;
  pageUrl: string;
  title: string;
  description: string;
  image: string;
  faqs: { question: string; answer: string }[];
  slug: string;
};

export type SchemaTemplate = {
  id: string;
  label: string;
  description: string;
  build: (ctx: SchemaContext) => Record<string, any> | null;
};

const titleCase = (s: string) => s.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());

export const SCHEMA_TEMPLATES: SchemaTemplate[] = [
  {
    id: "localbusiness",
    label: "Local business (car wash)",
    description: "Shows your business in Google Maps & local results.",
    build: (c) => ({
      "@type": "AutoWash",
      "@id": `${c.pageUrl}#business`,
      name: c.siteName,
      url: c.pageUrl,
      image: c.image || undefined,
      description: c.description || undefined,
      telephone: "+353 1 000 0000",
      priceRange: "€€",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Street address",
        addressLocality: "Dublin",
        addressCountry: "IE",
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          opens: "08:00",
          closes: "18:00",
        },
      ],
    }),
  },
  {
    id: "service",
    label: "Service",
    description: "Describes a service you offer on this page.",
    build: (c) => ({
      "@type": "Service",
      name: c.title,
      description: c.description || undefined,
      serviceType: c.title,
      url: c.pageUrl,
      provider: { "@type": "AutoWash", name: c.siteName, url: c.siteUrl },
      areaServed: { "@type": "Country", name: "Ireland" },
    }),
  },
  {
    id: "faq",
    label: "FAQ (from FAQ blocks)",
    description: "Builds FAQ schema from the FAQ blocks on this page.",
    build: (c) =>
      c.faqs.length
        ? {
            "@type": "FAQPage",
            mainEntity: c.faqs.map((f) => ({
              "@type": "Question",
              name: f.question,
              acceptedAnswer: { "@type": "Answer", text: f.answer },
            })),
          }
        : null,
  },
  {
    id: "breadcrumb",
    label: "Breadcrumbs",
    description: "Home › this page path in search results.",
    build: (c) => {
      const parts = c.slug.split("/").filter(Boolean);
      return {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: c.siteUrl },
          ...parts.map((p, i) => ({
            "@type": "ListItem",
            position: i + 2,
            name: i === parts.length - 1 && c.title ? c.title : titleCase(p),
            item: `${c.siteUrl}/${parts.slice(0, i + 1).join("/")}`,
          })),
        ],
      };
    },
  },
  {
    id: "webpage",
    label: "Web page",
    description: "Basic page information.",
    build: (c) => ({
      "@type": "WebPage",
      "@id": `${c.pageUrl}#webpage`,
      url: c.pageUrl,
      name: c.title,
      description: c.description || undefined,
      isPartOf: { "@type": "WebSite", name: c.siteName, url: c.siteUrl },
      primaryImageOfPage: c.image ? { "@type": "ImageObject", url: c.image } : undefined,
    }),
  },
];

/** Strip "@context" from nested nodes and drop undefined values. */
const tidy = (o: Record<string, any>) => {
  const { "@context": _ctx, ...rest } = o; // eslint-disable-line @typescript-eslint/no-unused-vars
  return JSON.parse(JSON.stringify(rest));
};

/** Merge a new schema node into existing JSON-LD text. Replaces a node of the same @type. */
export function mergeSchema(existing: string, node: Record<string, any>): string {
  let nodes: Record<string, any>[] = [];
  const body = existing.trim().replace(/^\s*<script[^>]*>/i, "").replace(/<\/script>\s*$/i, "");
  if (body) {
    try {
      const parsed = JSON.parse(body);
      if (Array.isArray(parsed)) nodes = parsed;
      else if (Array.isArray(parsed["@graph"])) nodes = parsed["@graph"];
      else nodes = [parsed];
    } catch {
      nodes = []; // invalid existing JSON is replaced
    }
  }
  const clean = tidy(node);
  nodes = nodes.map(tidy).filter((n) => n["@type"] !== clean["@type"]);
  nodes.push(clean);
  const doc = nodes.length === 1 ? { "@context": "https://schema.org", ...nodes[0] } : { "@context": "https://schema.org", "@graph": nodes };
  return JSON.stringify(doc, null, 2);
}

export function listSchemaTypes(text: string): string[] {
  try {
    const body = text.replace(/^\s*<script[^>]*>/i, "").replace(/<\/script>\s*$/i, "");
    const p = JSON.parse(body);
    const nodes = Array.isArray(p) ? p : Array.isArray(p["@graph"]) ? p["@graph"] : [p];
    return nodes.map((n: any) => String(n?.["@type"] ?? "?"));
  } catch {
    return [];
  }
}
