import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { ensureTitleLength } from "@/lib/seo/pageMeta";
import { ArrowLeft, Clock, Calendar, Share2, Tag } from "lucide-react";
import type { Data } from "@measured/puck";
import { PostPuckRenderer } from "@/components/puck/PostPuckRenderer";
import type { PostComponentMap } from "@/lib/puck/post-config";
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
interface BlogTag {
  id: number;
  name: string;
  slug: string;
}
interface BlogSeo {
  title: string | null;
  description: string | null;
  keywords: string | null;
}
interface BlogSocial {
  og_title: string | null;
  og_description: string | null;
  og_image_url: string | null;
}
interface BlogPost {
  id: number;
  title: string;
  slug: string;
  status: string;
  excerpt: string | null;
  content: string;
  published_at: string | null;
  updated_at?: string | null;
  featured_image_url: string | null;
  reading_time_minutes: number | null;
  seo: BlogSeo;
  social: BlogSocial;
  category: BlogCategory | null;
  tags: BlogTag[];
  author: BlogAuthor | null;
}
interface GetBlogBySlugResponse {
  message: string;
  data: { post: BlogPost };
}
interface GetBlogsResponse {
  message: string;
  data: { posts: BlogPost[] };
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

interface BlogPostProps {
  params: Promise<{ slug: string }>;
}

async function getPostData(slug: string): Promise<BlogPost | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/posts/${slug}`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return null;

    const json: GetBlogBySlugResponse = await res.json();
    const post = json?.data?.post;
    if (!post || post.status !== "published") return null;

    return post;
  } catch {
    return null;
  }
}

async function getRelatedPosts(currentSlug: string, categorySlug: string | null): Promise<BlogPost[]> {
  try {
    const res = await fetch(`${API_BASE_URL}/posts`, {
      next: { revalidate: 60 },
    });
    if (!res.ok) return [];

    const json: GetBlogsResponse = await res.json();
    const posts = (json?.data?.posts ?? []).filter(
      (p) => p.status === "published" && p.slug !== currentSlug
    );

    if (categorySlug) {
      const sameCategory = posts.filter((p) => p.category?.slug === categorySlug);
      if (sameCategory.length >= 4) return sameCategory.slice(0, 4);
      const others = posts.filter((p) => p.category?.slug !== categorySlug);
      return [...sameCategory, ...others].slice(0, 4);
    }

    return posts.slice(0, 4);
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: BlogPostProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostData(slug);

  if (!post) return { title: "Post Not Found" };

  return {
    title: ensureTitleLength(post.seo?.title || post.title),
    description: post.seo?.description || post.excerpt || undefined,
    keywords: post.seo?.keywords || undefined,
    alternates: { canonical: `/blogs/${slug}` },
    openGraph: {
      title: post.social?.og_title || post.title,
      description: post.social?.og_description || post.excerpt || undefined,
      images: post.social?.og_image_url ? [{ url: post.social.og_image_url }] : undefined,
      type: "article",
      publishedTime: post.published_at || undefined,
      authors: post.author?.name ? [post.author.name] : undefined,
    },
    twitter: {
      title: post.social?.og_title || post.title,
      description: post.social?.og_description || post.excerpt || undefined,
      images: post.social?.og_image_url ? [post.social.og_image_url] : undefined,
      card: "summary_large_image",
    },
  };
}

export default async function BlogPostPage({ params }: BlogPostProps) {
  const { slug } = await params;
  const [post, relatedPosts] = await Promise.all([
    getPostData(slug),
    getRelatedPosts(slug, null),
  ]);

  if (!post) notFound();

  if (relatedPosts.length === 0 && post.category) {
    const fetched = await getRelatedPosts(slug, post.category.slug);
    if (fetched.length > 0) {
      relatedPosts.push(...fetched);
    }
  }

  let puckData: Data<PostComponentMap> | null = null;
  try {
    const parsed: unknown = JSON.parse(post.content);
    if (
      parsed &&
      typeof parsed === "object" &&
      Array.isArray((parsed as { content?: unknown }).content)
    ) {
      puckData = parsed as Data<PostComponentMap>;
    }
  } catch {
    puckData = null;
  }
  const hasPuckContent = Boolean(puckData?.content.length);

  return (
    <article className="min-h-screen bg-white">
      <PageDataLayer
        page_type="blog_post"
        page_id={post.id}
        page_template={hasPuckContent ? "cms" : "html"}
        content_type="article"
        page_category={post.category?.name}
        page_author={post.author?.name}
        breadcrumb={["Home", "Blog", post.title]}
        articleBodySelector="[data-analytics-article-body]"
        article={{
          article_id: String(post.id),
          article_title: post.title,
          article_category: post.category?.name,
          article_author: post.author?.name,
          article_published_date: post.published_at ?? undefined,
          article_modified_date: post.updated_at ?? undefined,
          article_tags: post.tags?.map((t) => t.name).join(", ") || undefined,
        }}
      />
      <div className="container mx-auto px-4 max-w-7xl pb-12 sm:pb-16">
        <div className="flex flex-col gap-8 lg:flex-row lg:gap-10">
          <div className="flex-1 min-w-0 max-w-4xl">
            <div className="pt-8 sm:pt-10 lg:pt-12 pb-6">


              
              <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 leading-tight mb-4 max-w-4xl">
                {post.title}
              </h1>
              {post.excerpt && (
                <p className="text-lg text-gray-600 leading-relaxed max-w-4xl">{post.excerpt}</p>
              )}
            </div>

            {post.featured_image_url && (
              <div className="container mx-auto max-w-6xl mb-8">
                <div className="max-w-4xl rounded-2xl overflow-hidden shadow-md">
                  <img
                    src={post.featured_image_url}
                    alt={post.title}
                    className="w-full h-auto max-h-[500px] object-cover"
                  />
                </div>
              </div>
            )}

    


            <div className="[&_a]:!text-blue-600 [&_a]:!underline" data-analytics-article-body>
              {hasPuckContent && puckData ? (
                <PostPuckRenderer
                  data={puckData}
                  className="prose prose-lg max-w-none prose-red"
                />
              ) : (
                <div className="prose prose-lg p-0 max-w-none" dangerouslySetInnerHTML={{ __html: post.content }} />
              )}
            </div>

            {post.tags && post.tags.length > 0 && (
              <div className="py-8 border-t border-gray-100 mt-8">
                <div className="flex items-center gap-2 mb-4">
                  <Tag size={16} className="text-gray-400" />
                  <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Tags</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="px-4 py-2 bg-gray-50 text-gray-700 rounded-lg text-sm font-medium hover:bg-primary/10 hover:text-primary transition-colors"
                    >
                      #{tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {relatedPosts.length > 0 && (
            <aside className="w-full lg:w-80 lg:shrink-0 mt-0 lg:mt-15">
              <div className="lg:sticky lg:top-24 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <h3 className="text-base font-bold text-gray-900 mb-5 pb-3 border-b border-gray-100">
                  Related Posts
                </h3>
                <div className="flex flex-col gap-5">
                  {relatedPosts.map((rp) => (
                    <Link
                      key={rp.id}
                      href={`/blogs/${rp.slug}`}
                      className="group flex gap-4"
                    >
                      <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-gray-100">
                        {rp.featured_image_url ? (
                          <img
                            src={rp.featured_image_url}
                            alt={rp.title}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center">
                            <span className="text-2xl">📝</span>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 py-0.5">
                        <h4 className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                          {rp.title}
                        </h4>
                        <div className="flex items-center gap-2 mt-1.5">
                          {rp.category && (
                            <span className="text-xs font-medium text-primary">{rp.category.name}</span>
                          )}
                          {rp.published_at && (
                            <span className="text-xs text-gray-400">{formatDate(rp.published_at)}</span>
                          )}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>

      <div className="bg-gray-50 border-t border-gray-100">
        <div className="container mx-auto px-4 max-w-6xl py-12 sm:py-16">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-10 pb-10 border-b border-gray-200">
            <div className="flex items-center gap-2">
              <Share2 size={18} className="text-gray-700" />
              <span className="font-bold text-gray-900">Share this article</span>
            </div>
            <div className="flex gap-3">
              <button
                aria-label="Share on Facebook"
                className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-[#1877F2] hover:text-white hover:border-[#1877F2] transition-all duration-200 shadow-sm"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </button>
              <button
                aria-label="Share on Twitter"
                className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-black hover:text-white hover:border-black transition-all duration-200 shadow-sm"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                </svg>
              </button>
              <button
                aria-label="Share on LinkedIn"
                className="w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-[#0A66C2] hover:text-white hover:border-[#0A66C2] transition-all duration-200 shadow-sm"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </button>
            </div>
          </div>

          <Link
            href="/blogs"
            className="inline-flex items-center gap-2 text-primary font-semibold hover:text-primary/80 transition-colors group"
          >
            <ArrowLeft size={18} className="transition-transform group-hover:-translate-x-1" />
            Back to all posts
          </Link>
        </div>
      </div>
    </article>
  );
}