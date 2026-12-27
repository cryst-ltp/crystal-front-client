/**
 * Puck Builder Page — premium editor experience
 *
 * Layout:
 *   ┌──────────────────────── Builder header (undo/redo · devices · edit/preview · save) ───┐
 *   │ Page settings drawer │ Components / Layers │        Live canvas        │ Block settings │
 *   └──────────────────────────────────────────────────────────────────────────────────────┘
 *
 * The header, component library, settings panel and field controls are Puck
 * overrides (components/puck/editor/overrides.tsx). Page-level state (title,
 * SEO, save) lives here and is shared with the header via BuilderChromeContext.
 */

"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Puck, Data } from "@measured/puck";
import { puckConfig } from "@/lib/puck/config";
import apiClient from "@/lib/api/client";
import { X } from "lucide-react";
import {
  BUILDER_VIEWPORTS,
  BuilderChromeContext,
  builderOverrides,
  type BuilderChrome,
} from "@/components/puck/editor/overrides";
import { SeoPanel, useSeoScore } from "@/components/puck/editor/seo/SeoPanel";
import type { SeoFields } from "@/components/puck/editor/seo/analyze";
import { siteConfig } from "@/config/site";
import { normalizeCanonical, resolvePublicPath } from "@/lib/seo/canonical";
import { slugify } from "@/components/puck/editor/seo/analyze";
import { migratePuckData } from "@/components/puck/editor/migrate";

function BuilderContent() {
  const searchParams = useSearchParams();

  const [pageId, setPageId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [data, setData] = useState<Data>({ content: [], root: {} });

  // SEO & Social State
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [seoKeywords, setSeoKeywords] = useState("");
  const [canonicalUrl, setCanonicalUrl] = useState("");
  const [isNoIndex, setIsNoIndex] = useState(false);
  const [isNoFollow, setIsNoFollow] = useState(false);

  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");
  const [ogImage, setOgImage] = useState("");

  const [twitterTitle, setTwitterTitle] = useState("");
  const [twitterDescription, setTwitterDescription] = useState("");
  const [twitterImage, setTwitterImage] = useState("");

  const [schemaMarkup, setSchemaMarkup] = useState("");
  // Stored inside the page content (root props) — the API has no column for it
  const [focusKeyword, setFocusKeyword] = useState("");
  // Locations & sites — used to work out the page's real public URL
  const [siteLocations, setSiteLocations] = useState<{ url_prefix: string; sites: { slug: string }[] }[]>([]);

  useEffect(() => {
    apiClient
      .get<{ locations: { url_prefix: string; sites: { slug: string }[] }[] }>("/sites")
      .then((r) => setSiteLocations(r.data?.locations ?? []))
      .catch(() => {});
  }, []);

  const [siteId, setSiteId] = useState("");
  const [locationId, setLocationId] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Auto-hide the save toast
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => setMessage(null), message.type === "success" ? 3000 : 6000);
    return () => clearTimeout(t);
  }, [message]);

  // Sync sidebar state to Puck root data for dynamic preview
  useEffect(() => {
    if (loading) return;

    setData(prev => ({
      ...prev,
      root: {
        ...prev.root,
        props: {
          ...prev.root?.props,
          site_id: siteId,
          location_id: locationId
        }
      }
    }));
  }, [siteId, locationId, loading]);

  useEffect(() => {
    const pageParam = searchParams.get("page");
    const tokenParam = searchParams.get("token");

    if (tokenParam) {
      setToken(tokenParam);
      apiClient.setToken(tokenParam);
    }

    if (pageParam && pageParam !== "new") {
      setPageId(pageParam);
      loadPage(pageParam);
    } else {
      setLoading(false);
      setSettingsOpen(true); // new page — start with title/slug
    }

  }, [searchParams]);

  const loadPage = async (id: string) => {
    try {
      const response: any = await apiClient.get(`/admin/pages/${id}`);
      const page = response.data.page;
      setTitle(page.title || "");
      setSlug(page.slug || "");
      setStatus(page.status || "draft");
      setSiteId(page.site_id?.toString() || "");
      setLocationId(page.location_id?.toString() || "");

      // Load SEO & Social
      const seo = page.seo || {};
      const social = page.social || {};
      setSeoTitle(seo.title || "");
      setSeoDescription(seo.description || "");
      setSeoKeywords(seo.keywords || "");
      setCanonicalUrl(seo.canonical_url || "");
      setIsNoIndex(!!seo.is_noindex);
      setIsNoFollow(!!seo.is_nofollow);
      setSchemaMarkup(seo.schema_markup || "");

      setOgTitle(social.og_title || "");
      setOgDescription(social.og_description || "");
      setOgImage(social.og_image_url || "");

      setTwitterTitle(social.twitter_title || "");
      setTwitterDescription(social.twitter_description || "");
      setTwitterImage(social.twitter_image_url || "");

      if (page.content) {
        const parsed = typeof page.content === "string" ? JSON.parse(page.content) : page.content;
        // Give id-less blocks an id so Puck can select and edit them
        setData(migratePuckData(parsed));
        setFocusKeyword(parsed?.root?.props?.seo_focus_keyword || "");
      }
    } catch (error) {
      console.error("Failed to load page:", error);
      setMessage({ type: "error", text: "Failed to load page" });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      setSettingsOpen(true);
      setMessage({ type: "error", text: "Please enter a page title" });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const content = JSON.stringify({
        ...data,
        root: {
          ...data.root,
          props: { ...(data.root?.props ?? {}), seo_focus_keyword: focusKeyword },
        },
      });
      const payload = {
        title,
        slug: slug || title.toLowerCase().replace(/\s+/g, "-"),
        status,
        content,
        template: "puck",
        site_id: siteId ? parseInt(siteId) : null,
        location_id: locationId ? parseInt(locationId) : null,
        seo: {
          title: seoTitle,
          description: seoDescription,
          keywords: seoKeywords,
          canonical_url: normalizeCanonical(canonicalUrl),
          is_noindex: isNoIndex,
          is_nofollow: isNoFollow,
          schema_markup: schemaMarkup,
        },
        social: {
          og_title: ogTitle,
          og_description: ogDescription,
          og_image_url: ogImage,
          twitter_title: twitterTitle,
          twitter_description: twitterDescription,
          twitter_image_url: twitterImage,
        }
      };

      let response: any;
      if (pageId && pageId !== "new") {
        response = await apiClient.put(`/admin/pages/${pageId}`, payload);
      } else {
        try {
          response = await apiClient.post("/admin/pages", payload);
          const savedPage = response.data.page;
          setPageId(savedPage.id.toString());
          window.history.replaceState({}, "", `/builder?page=${savedPage.id}&token=${token}`);
        } catch (postError: any) {
          const currentSlug = slug || title.toLowerCase().replace(/\s+/g, "-");

          // ID Recovery Logic: If POST fails (Slug conflict or CORS Network Error),
          // try to find the page by slug to recover the ID.
          if (postError.message === "Network Error" || postError.response?.status === 422) {
            const pagesResponse: any = await apiClient.get("/admin/pages");
            const foundPage = pagesResponse.data.pages.find((p: any) => p.slug === currentSlug);

            if (foundPage) {
              console.log("Recovered page ID from slug conflict/network error:", foundPage.id);
              setPageId(foundPage.id.toString());
              window.history.replaceState({}, "", `/builder?page=${foundPage.id}&token=${token}`);
              // Now try updating the existing record
              response = await apiClient.put(`/admin/pages/${foundPage.id}`, payload);
            } else {
              throw postError; // Re-throw if we couldn't recover
            }
          } else {
            throw postError;
          }
        }
      }

      setMessage({ type: "success", text: "Page saved" });

      const finalPage = response?.data?.page;

      if (finalPage?.slug) {
        fetch("/api/revalidate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug: finalPage.slug }),
        }).catch(() => {});
      }

      if (window.opener && finalPage) {
        window.opener.postMessage({
          type: "page_saved",
          pageId: finalPage.id,
          title: finalPage.title,
          slug: finalPage.slug,
        }, "*");
      }
    } catch (error: any) {
      console.error("Save error:", error);
      setMessage({ type: "error", text: error.response?.data?.message || error.message || "Failed to save" });
    } finally {
      setSaving(false);
    }
  }, [title, slug, status, data, focusKeyword, pageId, token, siteId, locationId, seoTitle, seoDescription, seoKeywords, canonicalUrl, isNoIndex, isNoFollow, schemaMarkup, ogTitle, ogDescription, ogImage, twitterTitle, twitterDescription, twitterImage]);

  const seoFields: SeoFields = {
    title,
    slug,
    focusKeyword,
    seoTitle,
    seoDescription,
    seoKeywords,
    canonicalUrl,
    isNoIndex,
    isNoFollow,
    ogTitle,
    ogDescription,
    ogImage,
    twitterTitle,
    twitterDescription,
    twitterImage,
    schemaMarkup,
  };
  const publicPath = resolvePublicPath(slug || slugify(title), siteLocations);
  const { score: seoScore } = useSeoScore(seoFields, data, publicPath);

  if (loading) {
    return <BuilderLoading label="Loading builder…" />;
  }

  const setters: { [K in keyof SeoFields]: (v: SeoFields[K]) => void } = {
    title: setTitle,
    slug: setSlug,
    focusKeyword: setFocusKeyword,
    seoTitle: setSeoTitle,
    seoDescription: setSeoDescription,
    seoKeywords: setSeoKeywords,
    canonicalUrl: setCanonicalUrl,
    isNoIndex: setIsNoIndex,
    isNoFollow: setIsNoFollow,
    ogTitle: setOgTitle,
    ogDescription: setOgDescription,
    ogImage: setOgImage,
    twitterTitle: setTwitterTitle,
    twitterDescription: setTwitterDescription,
    twitterImage: setTwitterImage,
    schemaMarkup: setSchemaMarkup,
  };
  const onSeoChange = (patch: Partial<SeoFields & { status: "draft" | "published" }>) => {
    for (const [k, val] of Object.entries(patch)) {
      if (k === "status") setStatus(val as "draft" | "published");
      else (setters[k as keyof SeoFields] as (x: unknown) => void)(val);
    }
  };

  const chrome: BuilderChrome = {
    title,
    status,
    saving,
    isNew: !pageId,
    message,
    settingsOpen,
    seoScore,
    onToggleSettings: () => setSettingsOpen((o) => !o),
    onSave: handleSave,
    onClose: () => window.close(),
  };

  return (
    <BuilderChromeContext.Provider value={chrome}>
      <div className="cv-builder">
        <div className="cv-builder-body">
          {/* ── Page settings drawer ─────────────────────────────── */}
          {settingsOpen && (
            <aside className="cv-settings" aria-label="Page settings">
              <div className="cv-settings-head">
                <div>
                  <div className="cv-settings-title">Page settings &amp; SEO</div>
                  <div className="cv-settings-sub">Optimise this page for Google &amp; social sharing</div>
                </div>
                <button type="button" className="cv-hbtn" onClick={() => setSettingsOpen(false)} title="Close">
                  <X size={16} />
                </button>
              </div>

              <SeoPanel
                value={{ ...seoFields, status }}
                onChange={onSeoChange}
                data={data}
                siteUrl={siteConfig.url}
                siteName={siteConfig.name}
                isNew={!pageId}
                publicPath={publicPath}
              />
            </aside>
          )}

          {/* ── Puck editor ──────────────────────────────────────── */}
          <div className="cv-builder-puck">
            <Puck
              config={puckConfig}
              data={data}
              onChange={setData}
              onPublish={handleSave}
              overrides={builderOverrides}
              viewports={BUILDER_VIEWPORTS}
            />
          </div>
        </div>
      </div>
    </BuilderChromeContext.Provider>
  );
}

function BuilderLoading({ label }: { label?: string }) {
  return (
    <div className="cv-loading">
      <div className="cv-loading-inner">
        <div className="cv-loading-mark">CV</div>
        {label}
      </div>
    </div>
  );
}

export default function BuilderPage() {
  return (
    <Suspense fallback={<BuilderLoading />}>
      <BuilderContent />
    </Suspense>
  );
}
