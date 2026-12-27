/**
 * Divider Block Puck Component
 */

"use client";

import { ComponentConfig } from "@measured/puck";
import { DividerBlockProps } from "@/lib/puck/types";

export const DividerBlockConfig: ComponentConfig<DividerBlockProps> = {
  fields: {
    style: {
      type: "select",
      options: [
        { label: "Solid", value: "solid" },
        { label: "Dashed", value: "dashed" },
        { label: "Dotted", value: "dotted" },
      ],
    },
    color: { type: "text" },
    thickness: { type: "number" },
    spacing: { type: "number" },
  },
  defaultProps: {
    style: "solid",
    color: "#e5e7eb",
    thickness: 1,
    spacing: 32,
  },
  render: (props) => {
    return <DividerBlockComponent {...props} />;
  },
};

function DividerBlockComponent({
  style = "solid",
  color = "#e5e7eb",
  thickness = 1,
  spacing = 32,
}: DividerBlockProps) {
  return (
    <div style={{ padding: `${spacing}px 0` }}>
      <hr
        style={{
          borderTopStyle: style,
          borderTopWidth: `${thickness}px`,
          borderTopColor: color,
          borderLeft: "none",
          borderRight: "none",
          borderBottom: "none",
        }}
      />
    </div>
  );
}

export default DividerBlockComponent;
