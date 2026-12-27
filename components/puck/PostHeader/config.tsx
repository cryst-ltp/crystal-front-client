/**
 * Post Header Puck Component
 * Blog post header with title, meta, and featured image
 */

"use client";

import { ComponentConfig } from "@measured/puck";

export interface PostHeaderProps {
  showTitle: boolean;
  showExcerpt: boolean;
  showFeaturedImage: boolean;
  showMeta: boolean;
  showAuthor: boolean;
  alignment: "left" | "center" | "right";
}

export const PostHeaderConfig: ComponentConfig<PostHeaderProps> = {
  fields: {
    showTitle: {
      type: "radio",
      options: [{ label: "Show", value: true }, { label: "Hide", value: false }],
    },
    showExcerpt: {
      type: "radio",
      options: [{ label: "Show", value: true }, { label: "Hide", value: false }],
    },
    showFeaturedImage: {
      type: "radio",
      options: [{ label: "Show", value: true }, { label: "Hide", value: false }],
    },
    showMeta: {
      type: "radio",
      options: [{ label: "Show", value: true }, { label: "Hide", value: false }],
    },
    showAuthor: {
      type: "radio",
      options: [{ label: "Show", value: true }, { label: "Hide", value: false }],
    },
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
    showTitle: true,
    showExcerpt: true,
    showFeaturedImage: true,
    showMeta: true,
    showAuthor: true,
    alignment: "center",
  },
  render: ({
    showTitle,
    showExcerpt,
    showFeaturedImage,
    showMeta,
    showAuthor,
    alignment = "center",
  }) => {
    const alignmentClasses = {
      left: "text-left",
      center: "text-center",
      right: "text-right",
    };

    return (
      <header className="mb-8">
        {showFeaturedImage && (
          <div className="w-full h-64 md:h-96 bg-gray-200 rounded-xl mb-6 overflow-hidden">
            <div className="w-full h-full flex items-center justify-center text-gray-400">
              <div className="text-center">
                <svg className="w-16 h-16 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-sm">Featured Image</span>
              </div>
            </div>
          </div>
        )}

        <div className={alignmentClasses[alignment]}>
          {showTitle && (
            <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-gray-900 mb-4">
              Post Title
            </h1>
          )}

          {showMeta && (
            <div className={`flex items-center justify-center gap-4 text-sm text-gray-500 mb-4 ${alignment === "center" ? "justify-center" : alignment === "left" ? "justify-start" : "justify-end"}`}>
              <span>📅 Jan 15, 2024</span>
              <span>•</span>
              <span>📖 5 min read</span>
              <span>•</span>
              <span>🏷️ Category</span>
            </div>
          )}

          {showAuthor && (
            <div className={`flex items-center gap-3 mb-6 ${alignment === "center" ? "justify-center" : alignment === "left" ? "justify-start" : "justify-end"}`}>
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold">
                A
              </div>
              <div>
                <p className="font-semibold text-gray-900 text-sm">Author Name</p>
                <p className="text-xs text-gray-500">Content Writer</p>
              </div>
            </div>
          )}

          {showExcerpt && (
            <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              This is a sample excerpt from the blog post. It gives readers a quick preview of what the post is about...
            </p>
          )}
        </div>
      </header>
    );
  },
};

export default PostHeaderConfig;
