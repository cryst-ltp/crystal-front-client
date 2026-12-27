/**
 * Related Posts Puck Component
 * Display related blog posts
 */

"use client";

import { ComponentConfig } from "@measured/puck";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
export interface RelatedPost {
  id: string;
  title: string;
  excerpt: string;
  image?: string;
  imageAlt?: string;
  slug: string;
}

export interface RelatedPostsProps {
  title: string;
  posts: RelatedPost[];
  columns: 2 | 3;
  showImage: boolean;
  showExcerpt: boolean;
}

export const RelatedPostsConfig: ComponentConfig<RelatedPostsProps> = {
  fields: {
    title: { type: "text" },
    posts: {
      type: "array",
      getItemSummary: (item) => item.title || "Post",
      arrayFields: {
        id: { type: "text" },
        title: { type: "text" },
        excerpt: { type: "textarea" },
        image: { type: "text" },
        imageAlt: imageAltField(),
        slug: { type: "text" },
      },
    },
    columns: {
      type: "select",
      options: [
        { label: "2", value: 2 },
        { label: "3", value: 3 },
      ],
    },
    showImage: {
      type: "radio",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
    showExcerpt: {
      type: "radio",
      options: [
        { label: "Show", value: true },
        { label: "Hide", value: false },
      ],
    },
  },
  defaultProps: {
    title: "Related Posts",
    posts: [],
    columns: 3,
    showImage: true,
    showExcerpt: true,
  },
  render: ({ title, posts, columns, showImage, showExcerpt }) => {
    const columnClasses = {
      2: "md:grid-cols-2",
      3: "md:grid-cols-2 lg:grid-cols-3",
    };

    return (
      <section className="my-12">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8 text-center">
          {title}
        </h2>

        {posts.length > 0 ? (
          <div className={`grid gap-6 ${columnClasses[columns]}`}>
            {posts.map((post) => (
              <a
                key={post.id}
                href={`/blogs/${post.slug}`}
                className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow"
              >
                {showImage && (
                  <div className="h-48 bg-gray-200 overflow-hidden">
                    {post.image ? (
                      <img
                        src={post.image}
                        alt={altText(post.imageAlt, post.title)}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <span className="text-sm">Image</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="p-4">
                  <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 hover:text-red-600 transition">
                    {post.title}
                  </h3>

                  {showExcerpt && (
                    <p className="text-sm text-gray-600 line-clamp-3">
                      {post.excerpt}
                    </p>
                  )}

                  <div className="mt-3 text-red-600 text-sm font-medium">
                    Read More →
                  </div>
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-xl">
            <p className="text-gray-500">No related posts configured yet.</p>
          </div>
        )}
      </section>
    );
  },
};

export default RelatedPostsConfig;
