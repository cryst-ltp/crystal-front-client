/**
 * Table of Contents Puck Component
 * Navigation for long blog posts
 */

"use client";

import { ComponentConfig } from "@measured/puck";

export interface TOCItem {
  id: string;
  title: string;
  level: 1 | 2 | 3;
}

export interface TableOfContentsProps {
  title: string;
  items: TOCItem[];
  collapsed: boolean;
}

export const TableOfContentsConfig: ComponentConfig<TableOfContentsProps> = {
  fields: {
    title: { type: "text" },
    items: {
      type: "array",
      getItemSummary: (item) => item.title || "Section",
      arrayFields: {
        id: { type: "text" },
        title: { type: "text" },
        level: {
          type: "select",
          options: [
            { label: "H2", value: 1 },
            { label: "H3", value: 2 },
            { label: "H4", value: 3 },
          ],
        },
      },
    },
    collapsed: {
      type: "radio",
      options: [
        { label: "Expanded", value: false },
        { label: "Collapsed", value: true },
      ],
    },
  },
  defaultProps: {
    title: "Table of Contents",
    items: [],
    collapsed: false,
  },
  render: ({ title, items, collapsed }) => {
    return (
      <nav className="bg-gray-50 rounded-xl p-6 my-8 max-w-md">
        <h3 className="text-lg font-bold text-gray-900 mb-4">{title}</h3>

        {items.length > 0 ? (
          <ul className="space-y-2">
            {items.map((item, index) => (
              <li
                key={item.id}
                style={{ paddingLeft: `${(item.level - 1) * 16}px` }}
              >
                <a
                  href={`#${item.id}`}
                  className={`text-sm hover:text-red-600 transition ${
                    item.level === 1
                      ? "font-semibold text-gray-900"
                      : item.level === 2
                      ? "text-gray-700"
                      : "text-gray-500"
                  }`}
                >
                  {index + 1}. {item.title}
                </a>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-gray-500">
            Add section headings to auto-generate table of contents.
          </p>
        )}
      </nav>
    );
  },
};

export default TableOfContentsConfig;
