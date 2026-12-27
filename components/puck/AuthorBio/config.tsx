/**
 * Author Bio Puck Component
 * Author information box for blog posts
 */

"use client";

import { ComponentConfig } from "@measured/puck";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
export interface AuthorBioProps {
  authorName: string;
  authorRole: string;
  authorBio: string;
  authorImage?: string;
  authorImageAlt?: string;
  showSocial: boolean;
  layout: "horizontal" | "vertical";
}

export const AuthorBioConfig: ComponentConfig<AuthorBioProps> = {
  fields: {
    authorName: { type: "text" },
    authorRole: { type: "text" },
    authorBio: { type: "textarea" },
    authorImage: { type: "text" },
    authorImageAlt: imageAltField("Author Image Alt Text"),
    showSocial: {
      type: "radio",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
    layout: {
      type: "radio",
      options: [
        { label: "Horizontal", value: "horizontal" },
        { label: "Vertical", value: "vertical" },
      ],
    },
  },
  defaultProps: {
    authorName: "Author Name",
    authorRole: "Content Writer",
    authorBio: "Write a short bio about the author here...",
    showSocial: true,
    layout: "horizontal",
  },
  render: ({
    authorName,
    authorRole,
    authorBio,
    authorImage,
    authorImageAlt,
    showSocial,
    layout,
  }) => {
    return (
      <div className={`bg-gray-50 rounded-2xl p-6 md:p-8 my-8 ${layout === "horizontal" ? "flex gap-6 items-center" : ""}`}>
        <div className="flex-shrink-0">
          {authorImage ? (
            <img
              src={authorImage}
              alt={altText(authorImageAlt, authorName)}
              className="w-20 h-20 rounded-full object-cover"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold text-2xl">
              {authorName.charAt(0)}
            </div>
          )}
        </div>

        <div className={`flex-1 ${layout === "horizontal" ? "" : "text-center mt-4"}`}>
          <h3 className="text-xl font-bold text-gray-900 mb-1">{authorName}</h3>
          <p className="text-sm text-red-600 font-medium mb-3">{authorRole}</p>
          <p className="text-gray-600 leading-relaxed">{authorBio}</p>

          {showSocial && (
            <div className={`flex gap-3 mt-4 ${layout === "horizontal" ? "" : "justify-center"}`}>
              <button className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center hover:bg-blue-700 transition">
                <span className="text-xs">in</span>
              </button>
              <button className="w-8 h-8 rounded-full bg-sky-500 text-white flex items-center justify-center hover:bg-sky-600 transition">
                <span className="text-xs">𝕏</span>
              </button>
              <button className="w-8 h-8 rounded-full bg-blue-800 text-white flex items-center justify-center hover:bg-blue-900 transition">
                <span className="text-xs">f</span>
              </button>
            </div>
          )}
        </div>
      </div>
    );
  },
};

export default AuthorBioConfig;
