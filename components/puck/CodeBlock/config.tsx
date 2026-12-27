/**
 * Code Block Puck Component
 * Display code snippets with syntax highlighting style
 */

"use client";

import { ComponentConfig } from "@measured/puck";

export interface CodeBlockProps {
  code: string;
  language: string;
  title?: string;
  showLineNumbers: boolean;
  theme: "light" | "dark";
}

export const CodeBlockConfig: ComponentConfig<CodeBlockProps> = {
  fields: {
    code: { type: "textarea" },
    language: { type: "text" },
    title: { type: "text" },
    showLineNumbers: {
      type: "radio",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
    theme: {
      type: "radio",
      options: [
        { label: "Light", value: "light" },
        { label: "Dark", value: "dark" },
      ],
    },
  },
  defaultProps: {
    code: "// Your code here\nfunction hello() {\n  console.log('Hello, World!');\n}",
    language: "javascript",
    title: "",
    showLineNumbers: true,
    theme: "dark",
  },
  render: ({ code, language, title, showLineNumbers, theme }) => {
    const lines = code.split("\n");

    return (
      <div className={`my-6 rounded-xl overflow-hidden ${theme === "dark" ? "bg-gray-900" : "bg-gray-100"}`}>
        {(title || language) && (
          <div className={`flex items-center justify-between px-4 py-2 ${theme === "dark" ? "bg-gray-800" : "bg-gray-200"}`}>
            {title && (
              <span className={`text-sm font-medium ${theme === "dark" ? "text-gray-300" : "text-gray-700"}`}>
                {title}
              </span>
            )}
            {language && (
              <span className={`text-xs px-2 py-1 rounded ${theme === "dark" ? "bg-gray-700 text-gray-300" : "bg-gray-300 text-gray-700"}`}>
                {language}
              </span>
            )}
          </div>
        )}

        <div className="overflow-x-auto">
          <pre className={`p-4 text-sm font-mono ${theme === "dark" ? "text-gray-100" : "text-gray-900"}`}>
            {showLineNumbers ? (
              <div>
                {lines.map((line, index) => (
                  <div key={index} className="flex">
                    <span className={`w-8 flex-shrink-0 text-right pr-4 select-none ${theme === "dark" ? "text-gray-600" : "text-gray-400"}`}>
                      {index + 1}
                    </span>
                    <span className="flex-1">{line || " "}</span>
                  </div>
                ))}
              </div>
            ) : (
              code
            )}
          </pre>
        </div>
      </div>
    );
  },
};

export default CodeBlockConfig;
