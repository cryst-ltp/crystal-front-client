"use client";

import { ComponentConfig } from "@measured/puck";
import { Mail, MessageCircle, Phone } from "lucide-react";

interface ContactCard {
  icon?: "phone" | "email" | "message";
  title: string;
  content: string;
  subtext?: string;
  action?: string;
}

export interface ContactCardsProps {
  cards: ContactCard[];
}

const iconMap = {
  phone: Phone,
  email: Mail,
  message: MessageCircle,
} as const;

export const ContactCardsConfig: ComponentConfig<ContactCardsProps> = {
  fields: {
    cards: {
      type: "array",
      arrayFields: {
        icon: {
          type: "select",
          options: [
            { label: "Phone", value: "phone" },
            { label: "Email", value: "email" },
            { label: "Message", value: "message" },
          ],
        },
        title: { type: "text" },
        content: { type: "text" },
        subtext: { type: "text" },
        action: { type: "text" },
      },
      defaultItemProps: {
        icon: "phone",
        title: "Call Us",
        content: "020 1234 5678",
        subtext: "Mon-Sat: 8am-6pm",
        action: "tel:02012345678",
      },
      getItemSummary: (item) => item.title || "Contact card",
    },
  },
  defaultProps: {
    cards: [],
  },
  render: ({ cards }) => {
    if (!cards?.length) return <></>;

    return (
      <section className="bg-white py-12 md:py-16">
        <div className="mx-auto max-w-7xl px-4">
          <div className="grid gap-6 md:grid-cols-3">
            {cards.map((card, idx) => {
              const Icon = iconMap[card.icon || "phone"];
              const body = (
                <div className="rounded-xl border border-gray-200 bg-gray-50 p-6 transition hover:shadow-md">
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-bold text-gray-900">{card.title}</h3>
                  <p className="mt-2 font-semibold text-gray-800">{card.content}</p>
                  {card.subtext ? <p className="mt-1 text-sm text-gray-600">{card.subtext}</p> : null}
                </div>
              );

              if (card.action) {
                return (
                  <a key={`${card.title}-${idx}`} href={card.action} className="block">
                    {body}
                  </a>
                );
              }

              return <div key={`${card.title}-${idx}`}>{body}</div>;
            })}
          </div>
        </div>
      </section>
    );
  },
};

export default ContactCardsConfig;
