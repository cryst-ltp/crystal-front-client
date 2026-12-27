/**
 * Timeline Puck Component
 * Milestone timeline for About page
 */

"use client";

import { ComponentConfig } from "@measured/puck";

export interface TimelineItem {
  id: string;
  year: string;
  title: string;
  description: string;
  icon?: string;
}

export interface TimelineProps {
  title: string;
  subtitle?: string;
  items: TimelineItem[];
  columns?: 2 | 3 | 4;
}

export const TimelineConfig: ComponentConfig<TimelineProps> = {
  fields: {
    title: { type: "text" },
    subtitle: { type: "text" },
    items: {
      type: "array",
      getItemSummary: (item) => item.year || "Milestone",
      arrayFields: {
        id: { type: "text" },
        year: { type: "text" },
        title: { type: "text" },
        description: { type: "textarea" },
        icon: { type: "text" },
      },
    },
    columns: {
      type: "select",
      options: [
        { label: "2", value: 2 },
        { label: "3", value: 3 },
        { label: "4", value: 4 },
      ],
    },
  },
  defaultProps: {
    title: "Our Journey",
    subtitle: "From a single vision to a nationwide network of excellence",
    items: [],
    columns: 4,
  },
  render: ({ title, subtitle, items, columns = 4 }) => {
    const columnClasses = {
      2: "md:grid-cols-2",
      3: "md:grid-cols-3",
      4: "md:grid-cols-2 lg:grid-cols-4",
    };

    return (
      <div className="bg-gray-50 py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
              {title}
            </h2>
            {subtitle && (
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                {subtitle}
              </p>
            )}
          </div>

          <div className={`grid gap-8 ${columnClasses[columns]}`}>
            {items.map((milestone) => (
              <div
                key={milestone.id}
                className="bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow duration-300"
              >
                {milestone.icon && (
                  <div className="text-4xl mb-4">{milestone.icon}</div>
                )}
                <div className="text-primary font-bold text-lg mb-2">
                  {milestone.year}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">
                  {milestone.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {milestone.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  },
};

export default TimelineConfig;
