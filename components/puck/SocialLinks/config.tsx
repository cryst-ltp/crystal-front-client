"use client";

import { ComponentConfig } from "@measured/puck";
import { Facebook, Instagram, Twitter } from "lucide-react";


interface SocialLink {
  platform?: "facebook" | "instagram" | "twitter";
  url: string;
}

export interface SocialLinksProps {
  title?: string;
  links: SocialLink[];
}

const platformIcons = {
  facebook: Facebook,
  instagram: Instagram,
  twitter: Twitter,
} as const;

const platformLabels = {
  facebook: "Facebook",
  instagram: "Instagram",
  twitter: "Twitter",
} as const;

export const SocialLinksConfig: ComponentConfig<SocialLinksProps> = {
  fields: {
    title: { type: "text" },
    links: {
      type: "array",
      arrayFields: {
        platform: {
          type: "select",
          options: [
            { label: "Facebook", value: "facebook" },
            { label: "Instagram", value: "instagram" },
            { label: "Twitter", value: "twitter" },
          ],
        },
        url: { type: "text" },
      },
      defaultItemProps: {
        platform: "facebook",
        url: "https://facebook.com",
      },
      getItemSummary: (item) => item.platform || "social",
    },
  },
  defaultProps: {
    title: "Follow Us",
    links: [],
  },
  render: ({ title, links }) => {
    if (!links?.length) return <></>;

    return (
      <section className="bg-gray-50 py-12 md:py-14">
        <div className="mx-auto max-w-7xl px-4 text-center">
          {title ? <h2 className="text-2xl font-bold text-gray-900">{title}</h2> : null}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {links.map((link, idx) => {
              const platform = link.platform || "facebook";
              const Icon = platformIcons[platform];
              return (
                <a
                  key={`${platform}-${idx}`}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 transition hover:border-red-200 hover:text-red-600"
                >
                  <Icon className="h-4 w-4" />
                  {platformLabels[platform]}
                </a>
              );
            })}
          </div>
        </div>
      </section>
    );
  },
};

export default SocialLinksConfig;
