"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useGetBlogsQuery } from "@/lib/redux/api/blogsApi";
import { formatDate } from "@/lib/utils/helpers";
import PageDataLayer from "@/components/analytics/PageDataLayer";

interface BlogAuthor {
  id: number;
  name: string;
  email: string;
}
interface BlogCategory {
  id: number;
  name: string;
  slug: string;
}
interface BlogPost {
  id: number;
  title: string;
  slug: string;
  status: string;
  excerpt: string | null;
  published_at: string | null;
  featured_image_url: string | null;
  reading_time_minutes: number | null;
  category: BlogCategory | null;
  author: BlogAuthor | null;
}
interface BlogPagination {
  current_page?: number;
  last_page?: number;
  per_page?: number;
  total?: number;
}

interface GetBlogsResponse {
  message: string;
  data: {
    posts: BlogPost[];
    pagination?: BlogPagination;
  };
}

export default function BlogPage() {
  const [page, setPage] = useState(1);
  const [allPosts, setAllPosts] = useState<BlogPost[]>([]);

  const { data, isLoading, isFetching, isError } = useGetBlogsQuery({ page, perPage: 12 }) as {
    data?: GetBlogsResponse;
    isLoading: boolean;
    isFetching: boolean;
    isError: boolean;
  };

  useEffect(() => {
    if (!data?.data?.posts) return;

    const incomingPosts = data.data.posts.filter((p) => p.status === "published");

    setAllPosts((prevPosts) => {
      const existingIds = new Set(prevPosts.map((post) => post.id));
      const mergedPosts = [...prevPosts];

      incomingPosts.forEach((post) => {
        if (!existingIds.has(post.id)) {
          mergedPosts.push(post);
          existingIds.add(post.id);
        }
      });

      return mergedPosts;
    });
  }, [data]);

  const posts = allPosts;
  const pagination = data?.data?.pagination;
  const currentPage = pagination?.current_page ?? page;
  const lastPage = pagination?.last_page ?? 1;
  const totalPosts = pagination?.total ?? posts.length;
  const hasMore = currentPage < lastPage && (data?.data?.posts?.length ?? 0) > 0;

  const analytics = (
    <PageDataLayer
      ready={!isLoading || isError}
      page_type="blog_listing"
      page_template="app"
      content_type="blog"
      breadcrumb={["Home", "Blog"]}
    />
  );

  if (isLoading && page === 1 && posts.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        {analytics}
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 text-center">
        {analytics}
        <p className="text-gray-600">Failed to load blog posts. Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
      {analytics}
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10 sm:mb-12">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 mb-4">
            Latest from the Blog
          </h1>
          <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto">
            Tips, news, and insights about car valeting and detailing
          </p>
        </div>

        {posts.length > 0 ? (
          <>
            <div className="mb-6 flex flex-col gap-2 text-sm text-gray-500 sm:flex-row sm:items-center sm:justify-between">
              <p>
                Showing <span className="font-semibold text-gray-700">{posts.length}</span> of{' '}
                <span className="font-semibold text-gray-700">{totalPosts}</span> posts
              </p>
              <p>Page {currentPage} of {lastPage}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {posts.map((post) => (
                <article
                  key={post.id}
                  className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-shadow duration-200 flex flex-col"
                >
                  <Link href={`/blogs/${post.slug}`} className="block h-44 sm:h-48 overflow-hidden">
                    {post.featured_image_url ? (
                      <img
                        src={post.featured_image_url}
                        alt={post.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
                        <span className="text-6xl">📝</span>
                      </div>
                    )}
                  </Link>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col">
                    <div className="flex items-center gap-3 text-xs text-gray-500 mb-3 flex-wrap">
                      {post.category && (
                        <span className="font-semibold text-red-600">{post.category.name}</span>
                      )}
                      {post.reading_time_minutes != null && (
                        <>
                          <span>•</span>
                          <span>{post.reading_time_minutes} min read</span>
                        </>
                      )}
                    </div>

                    <Link href={`/blogs/${post.slug}`}>
                      <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 line-clamp-2 hover:text-red-600 transition-colors">
                        {post.title}
                      </h2>
                    </Link>

                    {post.excerpt && (
                      <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-1">{post.excerpt}</p>
                    )}


                  </div>
                </article>
              ))}
            </div>

            {hasMore ? (
              <div className="flex justify-center mt-10">
                <button
                  onClick={() => setPage((currentPageValue) => currentPageValue + 1)}
                  disabled={isFetching}
                  className="px-8 py-3 bg-white border-2 border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:border-gray-300 hover:shadow-md transition-all duration-200 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {isFetching ? "Loading..." : "See More Posts"}
                </button>
              </div>
            ) : (
              <div className="mt-10 text-center text-sm text-gray-500">
                You&apos;ve reached the end of the posts.
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl">
            <div className="text-6xl mb-4">📝</div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No Posts Yet</h2>
            <p className="text-gray-600">Check back soon for new content!</p>
          </div>
        )}
      </div>
    </div>
  );
}