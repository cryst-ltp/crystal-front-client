/**
 * Simplified Puck Editor Configuration for Builder
 * Using basic component structure for reliability
 */

import { Config } from "@measured/puck";
import React from "react";

/**
 * Simple Puck Config using basic types
 */
export const simplePuckConfig: Config = {
  components: {
    ContentBlock: {
      fields: {
        content: { type: "textarea" },
        alignment: {
          type: "radio",
          options: [
            { label: "Left", value: "left" },
            { label: "Center", value: "center" },
            { label: "Right", value: "right" },
          ],
        },
      },
      defaultProps: {
        content: "Enter your content here...",
        alignment: "left",
      },
      render: (props: any) => {
        const content = props.content || "";
        const alignment = props.alignment || "left";
        const alignClass = alignment === "center" ? "text-center" : alignment === "right" ? "text-right" : "text-left";
        
        return React.createElement(
          "div",
          { className: `py-8 px-4 ${alignClass}` },
          React.createElement(
            "div",
            { className: "prose prose-lg max-w-none", dangerouslySetInnerHTML: { __html: content } }
          )
        );
      },
    },

    ImageBlock: {
      fields: {
        image: { type: "text" },
        title: { type: "text" },
      },
      defaultProps: {
        image: "",
        title: "Image",
      },
      render: (props: any) => {
        const image = props.image || "";
        const title = props.title || "";
        
        return React.createElement(
          "div",
          { className: "py-8 px-4" },
          React.createElement(
            "figure",
            { className: "max-w-4xl mx-auto" },
            image
              ? React.createElement("img", { src: image, alt: title, className: "w-full rounded-xl" })
              : React.createElement(
                  "div",
                  { className: "w-full h-64 bg-gray-200 rounded-xl flex items-center justify-center" },
                  React.createElement("span", { className: "text-gray-400" }, "Image placeholder")
                ),
            title && React.createElement("figcaption", { className: "text-center text-gray-500 mt-2" }, title)
          )
        );
      },
    },

    SpacingBlock: {
      fields: {
        size: {
          type: "select",
          options: [
            { label: "Small", value: "small" },
            { label: "Medium", value: "medium" },
            { label: "Large", value: "large" },
          ],
        },
      },
      defaultProps: { size: "medium" },
      render: (props: any) => {
        const size = props.size || "medium";
        const heightClass = size === "small" ? "py-8" : size === "large" ? "py-24" : "py-16";
        return React.createElement("div", { className: heightClass });
      },
    },

    DividerBlock: {
      fields: {
        style: {
          type: "select",
          options: [
            { label: "Solid", value: "solid" },
            { label: "Dashed", value: "dashed" },
          ],
        },
      },
      defaultProps: { style: "solid" },
      render: (props: any) => {
        const style = props.style || "solid";
        const borderStyle = style === "dashed" ? "dashed" : "solid";
        return React.createElement(
          "div",
          { className: "py-8 px-4" },
          React.createElement("hr", { className: `border-t-${borderStyle} border-gray-300` })
        );
      },
    },

    CTABlock: {
      fields: {
        title: { type: "text" },
        text: { type: "text" },
        url: { type: "text" },
        color: { type: "text" },
      },
      defaultProps: {
        title: "Call to Action",
        text: "Click me",
        url: "#",
        color: "bg-red-600",
      },
      render: (props: any) => {
        const title = props.title || "Call to Action";
        const text = props.text || "Click me";
        const url = props.url || "#";
        const color = props.color || "bg-red-600";
        
        return React.createElement(
          "div",
          { className: "py-12 px-4 text-center" },
          React.createElement("h2", { className: "text-2xl font-bold mb-4" }, title),
          React.createElement(
            "a",
            { href: url, className: `inline-block px-6 py-3 ${color} text-white rounded-lg` },
            text
          )
        );
      },
    },
  },
  categories: {
    "Basic": {
      title: "Basic",
      components: ["ContentBlock", "ImageBlock"],
    },
    "Layout": {
      title: "Layout",
      components: ["SpacingBlock", "DividerBlock"],
    },
    "Conversion": {
      title: "Conversion",
      components: ["CTABlock"],
    },
  },
};

export default simplePuckConfig;
