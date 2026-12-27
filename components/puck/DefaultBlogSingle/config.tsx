/**
 * Default Blog Single Page — Puck block
 *
 * Reproduces the /blogs/[slug] page design (title, excerpt, featured image,
 * post content, tags, related-posts sidebar, share bar, back link) as one
 * editable block. Every label, colour and section can be changed or hidden.
 *
 * Content source:
 *   - "auto"   → reads the post slug from the URL (/blogs/<slug>); in the
 *                editor it previews the "Preview post slug" or the latest post
 *   - "slug"   → always shows one specific post
 *   - "manual" → title / excerpt / image / body / tags typed in the editor
 */

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentConfig, Data } from "@measured/puck";
import { ArrowLeft, Calendar, Clock, Link2, Share2, Tag, User } from "lucide-react";
import { useGetBlogBySlugQuery, useGetBlogsQuery } from "@/lib/redux/api/blogsApi";
import { PostPuckRenderer } from "@/components/puck/PostPuckRenderer";
import type { PostComponentMap } from "@/lib/puck/post-config";
import { RichTextEditor } from "@/components/puck/DefaultSite/config";
import {
  colorField,
  imageField,
  numberField,
  segmentedField,
  selectField,
  toggleField,
} from "@/components/puck/editor/fields";
import { formatDate, normalizeRichContent } from "@/lib/utils/helpers";

import { altText, imageAltField } from "@/components/puck/shared/imageAlt";
// ─── Types ────────────────────────────────────────────────────────────────────

interface BlogPost {
  id: number;
  title: string;
  slug: string;
  status: string;
  excerpt: string | null;
  content: string;
  published_at: string | null;
  featured_image_url: string | null;
  reading_time_minutes: number | null;
  category: { id: number; name: string; slug: string } | null;
  tags: { id: number; name: string; slug: string }[];
  author: { id: number; name: string } | null;
}

type Source = "auto" | "slug" | "manual";

export interface DefaultBlogSingleProps {
  // Content source
  source: Source;
  postSlug: string;

  // Manual content
  manualTitle: string;
  manualExcerpt: string;
  manualImage: string;
  manualImageAlt?: string;
  manualContent: string;
  manualCategory: string;
  manualAuthor: string;
  manualDate: string;
  manualTags: { name: string }[];

  // Header
  showExcerpt: boolean;
  showMeta: boolean;
  titleSize: "sm" | "md" | "lg";
  titleColor: string;
  excerptColor: string;

  // Featured image
  showFeaturedImage: boolean;
  imageMaxHeight: number;
  imageRadius: number;

  // Body
  linkColor: string;
  accentColor: string;

  // Tags
  showTags: boolean;
  tagsLabel: string;

  // Related posts sidebar
  showRelated: boolean;
  relatedTitle: string;
  relatedCount: number;
  sidebarPosition: "right" | "left";

  // Share bar
  showShare: boolean;
  shareLabel: string;
  shareFacebook: boolean;
  shareX: boolean;
  shareLinkedIn: boolean;
  shareWhatsApp: boolean;
  shareCopyLink: boolean;

  // Back link
  showBackLink: boolean;
  backLinkText: string;
  backLinkUrl: string;

  // Messages
  notFoundText: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const TITLE_SIZES: Record<DefaultBlogSingleProps["titleSize"], string> = {
  sm: "text-xl sm:text-2xl",
  md: "text-2xl sm:text-3xl",
  lg: "text-3xl sm:text-4xl lg:text-5xl",
};

/** "/blogs/my-post" → "my-post"; anything else → "" */
function slugFromPath(pathname: string | null): string {
  const m = (pathname ?? "").match(/^\/blogs\/([^/?#]+)\/?$/);
  return m ? decodeURIComponent(m[1]) : "";
}

function extractPosts(resp: unknown): BlogPost[] {
  const r = resp as { data?: { posts?: BlogPost[] } | BlogPost[] } | undefined;
  const list = Array.isArray(r?.data) ? r?.data : r?.data?.posts;
  return (list ?? []).filter((p) => p && p.status === "published");
}

function parsePuckContent(content: string): Data<PostComponentMap> | null {
  try {
    const parsed: unknown = JSON.parse(content);
    if (parsed && typeof parsed === "object" && Array.isArray((parsed as { content?: unknown }).content)) {
      const data = parsed as Data<PostComponentMap>;
      return data.content.length ? data : null;
    }
  } catch {
    /* plain HTML */
  }
  return null;
}

const SAMPLE_POST: BlogPost = {
  id: 0,
  title: "How to keep your car looking showroom-fresh all year",
  slug: "sample-post",
  status: "published",
  excerpt: "Simple, practical valeting habits that protect your paintwork and interior between professional cleans.",
  content:
    "<p>This is sample content. Publish a blog post, or switch the content source to <strong>Manual</strong>, to see real content here.</p><h2>Wash little and often</h2><p>Regular washing stops road grime from bonding to your paint.</p>",
  published_at: new Date().toISOString(),
  featured_image_url: null,
  reading_time_minutes: 4,
  category: { id: 0, name: "Car Care", slug: "car-care" },
  tags: [
    { id: 1, name: "valeting", slug: "valeting" },
    { id: 2, name: "tips", slug: "tips" },
  ],
  author: { id: 0, name: "Crystal Valet" },
};

// ─── Share bar ────────────────────────────────────────────────────────────────

function ShareBar(props: DefaultBlogSingleProps & { title: string }) {
  const [copied, setCopied] = useState(false);

  // Share URLs are built at click time from the current page URL
  const t = encodeURIComponent(props.title);
  const u = "{URL}";
  const open = (template: string) =>
    window.open(template.replace("{URL}", encodeURIComponent(window.location.href)), "_blank", "noopener,noreferrer");
  const btn =
    "w-10 h-10 rounded-full bg-white border border-gray-200 flex items-center justify-center text-gray-600 hover:text-white transition-all duration-200 shadow-sm";

  const links = [
    props.shareFacebook && {
      label: "Share on Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
      hover: "hover:bg-[#1877F2] hover:border-[#1877F2]",
      path: "M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z",
    },
    props.shareX && {
      label: "Share on X",
      href: `https://twitter.com/intent/tweet?url=${u}&text=${t}`,
      hover: "hover:bg-black hover:border-black",
      path: "M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z",
    },
    props.shareLinkedIn && {
      label: "Share on LinkedIn",
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
      hover: "hover:bg-[#0A66C2] hover:border-[#0A66C2]",
      path: "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
    },
    props.shareWhatsApp && {
      label: "Share on WhatsApp",
      href: `https://wa.me/?text=${t}%20${u}`,
      hover: "hover:bg-[#25D366] hover:border-[#25D366]",
      path: "M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z",
    },
  ].filter(Boolean) as { label: string; href: string; hover: string; path: string }[];

  if (links.length === 0 && !props.shareCopyLink) return null;

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4">
      <div className="flex items-center gap-2">
        <Share2 size={18} className="text-gray-700" />
        <span className="font-bold text-gray-900">{props.shareLabel}</span>
      </div>
      <div className="flex gap-3">
        {links.map((l) => (
          <button
            key={l.label}
            type="button"
            onClick={() => open(l.href)}
            aria-label={l.label}
            className={`${btn} ${l.hover}`}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d={l.path} />
            </svg>
          </button>
        ))}
        {props.shareCopyLink && (
          <button
            type="button"
            aria-label="Copy link"
            title={copied ? "Link copied" : "Copy link"}
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href).then(() => {
                setCopied(true);
                setTimeout(() => setCopied(false), 1500);
              });
            }}
            className={`${btn} hover:bg-gray-800 hover:border-gray-800`}
          >
            <Link2 size={18} />
          </button>
        )}
      </div>
      {copied && <span className="text-sm text-gray-500">Link copied</span>}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function DefaultBlogSingle(props: DefaultBlogSingleProps & { isEditing?: boolean }) {
  const { source, postSlug, isEditing } = props;
  const pathname = usePathname();

  const urlSlug = slugFromPath(pathname);
  const wantedSlug =
    source === "manual" ? "" : source === "slug" ? postSlug.trim() : urlSlug || postSlug.trim();

  const { data: postResp, isLoading: postLoading, isError: postError } = useGetBlogBySlugQuery(
    { slug: wantedSlug, locale: undefined },
    { skip: !wantedSlug }
  );
  const { data: listResp, isLoading: listLoading } = useGetBlogsQuery(
    { page: 1, perPage: 20 },
    { skip: !props.showRelated && !(isEditing && !wantedSlug && source !== "manual") }
  );

  const allPosts = useMemo(() => extractPosts(listResp), [listResp]);

  // Resolve which post to show
  let post: BlogPost | null = null;
  let isSample = false;
  if (source === "manual") {
    post = {
      ...SAMPLE_POST,
      title: props.manualTitle,
      excerpt: props.manualExcerpt || null,
      content: props.manualContent,
      featured_image_url: props.manualImage || null,
      published_at: props.manualDate || null,
      reading_time_minutes: null,
      category: props.manualCategory ? { id: 0, name: props.manualCategory, slug: "" } : null,
      author: props.manualAuthor ? { id: 0, name: props.manualAuthor } : null,
      tags: (props.manualTags ?? [])
        .filter((t) => t?.name)
        .map((t, i) => ({ id: i, name: t.name, slug: t.name })),
    };
  } else if (wantedSlug) {
    const fetched = (postResp as { data?: { post?: BlogPost } } | undefined)?.data?.post;
    post = fetched && fetched.status === "published" ? fetched : null;
  } else if (isEditing) {
    // Editor with no slug: preview the latest post, or sample content
    post = allPosts[0] ?? null;
    if (!post && !listLoading) {
      post = SAMPLE_POST;
      isSample = true;
    }
  }

  const loading = (wantedSlug && postLoading) || (!wantedSlug && isEditing && listLoading && source !== "manual");

  const related = useMemo(() => {
    if (!props.showRelated || !post) return [];
    const others = allPosts.filter((p) => p.slug !== post!.slug);
    const cat = post.category?.slug;
    const sorted = cat
      ? [...others.filter((p) => p.category?.slug === cat), ...others.filter((p) => p.category?.slug !== cat)]
      : others;
    return sorted.slice(0, Math.max(1, props.relatedCount || 4));
  }, [allPosts, post, props.showRelated, props.relatedCount]);

  if (loading) {
    return (
      <div className="container mx-auto px-4 max-w-7xl py-16">
        <div className="max-w-4xl animate-pulse space-y-4">
          <div className="h-8 w-3/4 rounded bg-gray-200" />
          <div className="h-5 w-full rounded bg-gray-100" />
          <div className="h-64 w-full rounded-2xl bg-gray-100" />
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container mx-auto px-4 max-w-7xl py-16 text-center text-gray-500">
        {props.notFoundText}
        {isEditing && (
          <p className="mt-2 text-xs text-gray-400">
            {postError || wantedSlug
              ? `No published post found for slug "${wantedSlug}".`
              : "Enter a post slug, or open this page at /blogs/<slug>."}
          </p>
        )}
      </div>
    );
  }

  const puckData = parsePuckContent(post.content);
  const accentStyle = { color: props.accentColor };

  const sidebar =
    props.showRelated && related.length > 0 ? (
      <aside className="w-full lg:w-80 lg:shrink-0 mt-0 lg:mt-15">
        <div className="lg:sticky lg:top-24 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
          <h3 className="text-base font-bold text-gray-900 mb-5 pb-3 border-b border-gray-100">
            {props.relatedTitle}
          </h3>
          <div className="flex flex-col gap-5">
            {related.map((rp) => (
              <Link key={rp.id} href={`/blogs/${rp.slug}`} className="group flex gap-4">
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 bg-gray-100">
                  {rp.featured_image_url ? (
                    <img
                      src={rp.featured_image_url}
                      alt={altText(rp.title)}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center"
                      style={{ background: props.accentColor }}
                    >
                      <span className="text-2xl">📝</span>
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0 py-0.5">
                  <h4 className="text-sm font-semibold text-gray-900 leading-snug line-clamp-2 transition-colors group-hover:opacity-80">
                    {rp.title}
                  </h4>
                  <div className="flex items-center gap-2 mt-1.5">
                    {rp.category && (
                      <span className="text-xs font-medium" style={accentStyle}>
                        {rp.category.name}
                      </span>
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
    ) : null;

  const showFooter = props.showShare || props.showBackLink;

  return (
    <article className="min-h-screen bg-white">
      {isEditing && source !== "manual" && (
        <div className="bg-blue-50 border-b border-blue-100 px-4 py-2 text-xs text-blue-800">
          {isSample
            ? "Showing sample content — no published posts were found."
            : source === "auto" && !urlSlug
              ? `Previewing "${post.title}". On the live site this block shows the post from the URL (/blogs/<slug>).`
              : `Showing post: ${post.slug}`}
        </div>
      )}

      <div className="container mx-auto px-4 max-w-7xl pb-12 sm:pb-16">
        <div
          className={`flex flex-col gap-8 lg:gap-10 ${props.sidebarPosition === "left" ? "lg:flex-row-reverse" : "lg:flex-row"}`}
        >
          <div className="flex-1 min-w-0 max-w-4xl">
            <div className="pt-8 sm:pt-10 lg:pt-12 pb-6">
              <h1
                className={`${TITLE_SIZES[props.titleSize] ?? TITLE_SIZES.md} font-semibold leading-tight mb-4 max-w-4xl`}
                style={{ color: props.titleColor }}
              >
                {post.title}
              </h1>

              {props.showMeta && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4 text-sm text-gray-500">
                  {post.category?.name && (
                    <span className="font-semibold" style={accentStyle}>
                      {post.category.name}
                    </span>
                  )}
                  {post.author?.name && (
                    <span className="flex items-center gap-1.5">
                      <User size={14} /> {post.author.name}
                    </span>
                  )}
                  {post.published_at && (
                    <span className="flex items-center gap-1.5">
                      <Calendar size={14} /> {formatDate(post.published_at)}
                    </span>
                  )}
                  {post.reading_time_minutes ? (
                    <span className="flex items-center gap-1.5">
                      <Clock size={14} /> {post.reading_time_minutes} min read
                    </span>
                  ) : null}
                </div>
              )}

              {props.showExcerpt && post.excerpt && (
                <p className="text-lg leading-relaxed max-w-4xl" style={{ color: props.excerptColor }}>
                  {post.excerpt}
                </p>
              )}
            </div>

            {props.showFeaturedImage && post.featured_image_url && (
              <div className="mb-8">
                <div className="max-w-4xl overflow-hidden shadow-md" style={{ borderRadius: props.imageRadius }}>
                  <img
                    src={post.featured_image_url}
                    alt={altText(source === "manual" ? props.manualImageAlt : undefined, post.title)}
                    className="w-full h-auto object-cover"
                    style={{ maxHeight: props.imageMaxHeight || undefined }}
                  />
                </div>
              </div>
            )}

            <div className="blog-single-body">
              <style>{`.blog-single-body a{color:${props.linkColor} !important;text-decoration:underline !important;}`}</style>
              {puckData ? (
                <PostPuckRenderer data={puckData} className="prose prose-lg max-w-none prose-red" />
              ) : (
                <div
                  className="prose prose-lg p-0 max-w-none"
                  dangerouslySetInnerHTML={{ __html: normalizeRichContent(post.content || "") }}
                />
              )}
            </div>

            {props.showTags && post.tags?.length > 0 && (
              <div className="py-8 border-t border-gray-100 mt-8">
                <div className="flex items-center gap-2 mb-4">
                  <Tag size={16} className="text-gray-400" />
                  <span className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
                    {props.tagsLabel}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map((tag) => (
                    <span
                      key={tag.id}
                      className="px-4 py-2 bg-gray-50 text-gray-700 rounded-lg text-sm font-medium"
                    >
                      #{tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {sidebar}
        </div>
      </div>

      {showFooter && (
        <div className="bg-gray-50 border-t border-gray-100">
          <div className="container mx-auto px-4 max-w-6xl py-12 sm:py-16">
            {props.showShare && (
              <div className={props.showBackLink ? "mb-10 pb-10 border-b border-gray-200" : ""}>
                <ShareBar {...props} title={post.title} />
              </div>
            )}
            {props.showBackLink && (
              <Link
                href={props.backLinkUrl || "/blogs"}
                className="inline-flex items-center gap-2 font-semibold transition-colors group hover:opacity-80"
                style={accentStyle}
              >
                <ArrowLeft size={18} className="transition-transform group-hover:-translate-x-1" />
                {props.backLinkText}
              </Link>
            )}
          </div>
        </div>
      )}
    </article>
  );
}

// ─── Puck config ──────────────────────────────────────────────────────────────

const MANUAL_FIELDS = [
  "manualTitle",
  "manualExcerpt",
  "manualImage",
  "manualImageAlt",
  "manualContent",
  "manualCategory",
  "manualAuthor",
  "manualDate",
  "manualTags",
];

export const DefaultBlogSingleConfig: ComponentConfig<DefaultBlogSingleProps> = {
  label: "Default Blog Single Page",
  fields: {
    // ── Content source ──
    source: selectField("Content source", [
      { label: "Automatic (post from page URL)", value: "auto" },
      { label: "A specific post", value: "slug" },
      { label: "Manual content", value: "manual" },
    ]),
    postSlug: { type: "text", label: "Post slug (e.g. winter-car-care-tips)" },

    // ── Manual content ──
    manualTitle: { type: "text", label: "Title" },
    manualExcerpt: { type: "textarea", label: "Excerpt / intro" },
    manualImage: imageField("Featured image"),
    manualImageAlt: imageAltField("Featured Image Alt Text"),
    manualContent: {
      type: "custom",
      label: "Article content",
      render: ({ value, onChange }) => (
        <RichTextEditor
          value={value ?? ""}
          onChange={onChange}
          fontSize="16px"
          lineHeight="1.6"
          textColor="#1e293b"
          headingLevel="p"
          alignment="left"
        />
      ),
    },
    manualCategory: { type: "text", label: "Category" },
    manualAuthor: { type: "text", label: "Author" },
    manualDate: { type: "text", label: "Published date (YYYY-MM-DD)" },
    manualTags: {
      type: "array",
      label: "Tags",
      getItemSummary: (item) => item?.name || "Tag",
      defaultItemProps: { name: "new-tag" },
      arrayFields: { name: { type: "text", label: "Tag" } },
    },

    // ── Header ──
    titleSize: segmentedField("Title size", [
      { label: "S", value: "sm" },
      { label: "M", value: "md" },
      { label: "L", value: "lg" },
    ]),
    titleColor: colorField("Title colour"),
    showMeta: toggleField("Show category, author, date & reading time"),
    showExcerpt: toggleField("Show excerpt"),
    excerptColor: colorField("Excerpt colour"),

    // ── Featured image ──
    showFeaturedImage: toggleField("Show featured image"),
    imageMaxHeight: numberField("Image max height", { min: 150, max: 900, step: 10, unit: "px", slider: true }),
    imageRadius: numberField("Image corner radius", { min: 0, max: 48, unit: "px", slider: true }),

    // ── Colours ──
    accentColor: colorField("Accent colour (category, back link)"),
    linkColor: colorField("Link colour in article"),

    // ── Tags ──
    showTags: toggleField("Show tags"),
    tagsLabel: { type: "text", label: "Tags heading" },

    // ── Related posts ──
    showRelated: toggleField("Show related posts sidebar"),
    relatedTitle: { type: "text", label: "Related posts heading" },
    relatedCount: numberField("Number of related posts", { min: 1, max: 10, presets: [3, 4, 6] }),
    sidebarPosition: segmentedField("Sidebar position", [
      { label: "Right", value: "right" },
      { label: "Left", value: "left" },
    ]),

    // ── Share bar ──
    showShare: toggleField("Show share buttons"),
    shareLabel: { type: "text", label: "Share heading" },
    shareFacebook: toggleField("Facebook"),
    shareX: toggleField("X (Twitter)"),
    shareLinkedIn: toggleField("LinkedIn"),
    shareWhatsApp: toggleField("WhatsApp"),
    shareCopyLink: toggleField("Copy link"),

    // ── Back link ──
    showBackLink: toggleField("Show back link"),
    backLinkText: { type: "text", label: "Back link text" },
    backLinkUrl: { type: "text", label: "Back link URL" },

    // ── Messages ──
    notFoundText: { type: "text", label: "Message when the post isn't found" },
  },

  defaultProps: {
    source: "auto",
    postSlug: "",

    manualTitle: "Your blog post title",
    manualExcerpt: "A short introduction that summarises the article.",
    manualImage: "",
    manualImageAlt: "",
    manualContent: "<p>Start writing your article here…</p>",
    manualCategory: "",
    manualAuthor: "",
    manualDate: "",
    manualTags: [],

    showExcerpt: true,
    showMeta: false,
    titleSize: "md",
    titleColor: "#111827",
    excerptColor: "#4B5563",

    showFeaturedImage: true,
    imageMaxHeight: 500,
    imageRadius: 16,

    linkColor: "#2563EB",
    accentColor: "#0D32A3",

    showTags: true,
    tagsLabel: "Tags",

    showRelated: true,
    relatedTitle: "Related Posts",
    relatedCount: 4,
    sidebarPosition: "right",

    showShare: true,
    shareLabel: "Share this article",
    shareFacebook: true,
    shareX: true,
    shareLinkedIn: true,
    shareWhatsApp: false,
    shareCopyLink: false,

    showBackLink: true,
    backLinkText: "Back to all posts",
    backLinkUrl: "/blogs",

    notFoundText: "This article could not be found.",
  },

  // Only show the settings relevant to the current choices
  resolveFields: (data, { fields }) => {
    const f = { ...fields } as Record<string, unknown>;
    const p = data.props;
    if (p.source !== "manual") MANUAL_FIELDS.forEach((k) => delete f[k]);
    if (p.source === "manual") delete f.postSlug;
    if (p.source === "auto" && f.postSlug) {
      f.postSlug = { type: "text", label: "Fallback post slug (used when the URL has no post — optional)" };
    }
    if (!p.showExcerpt) delete f.excerptColor;
    if (!p.showFeaturedImage) ["imageMaxHeight", "imageRadius"].forEach((k) => delete f[k]);
    if (!p.showTags) delete f.tagsLabel;
    if (!p.showRelated) ["relatedTitle", "relatedCount", "sidebarPosition"].forEach((k) => delete f[k]);
    if (!p.showShare)
      ["shareLabel", "shareFacebook", "shareX", "shareLinkedIn", "shareWhatsApp", "shareCopyLink"].forEach(
        (k) => delete f[k]
      );
    if (!p.showBackLink) ["backLinkText", "backLinkUrl"].forEach((k) => delete f[k]);
    return f as typeof fields;
  },

  render: ({ puck, ...props }) => (
    <DefaultBlogSingle {...(props as DefaultBlogSingleProps)} isEditing={puck?.isEditing} />
  ),
};

export default DefaultBlogSingle;
