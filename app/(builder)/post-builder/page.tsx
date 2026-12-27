"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Puck, Data } from "@measured/puck";
import { postPuckConfig, PostComponentMap } from "@/lib/puck/post-config";
import apiClient from "@/lib/api/client";
import { migratePuckData } from "@/components/puck/editor/migrate";
import { Settings, Globe, Share2, Type, Link as LinkIcon, FileText, Hash } from "lucide-react";

function PostBuilderContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [postId, setPostId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [categoryId, setCategoryId] = useState<string>("");
  const [data, setData] = useState<Data<PostComponentMap>>({ content: [], root: {} });

  // SEO & Social State
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [seoKeywords, setSeoKeywords] = useState("");
  const [ogTitle, setOgTitle] = useState("");
  const [ogDescription, setOgDescription] = useState("");
  const [ogImage, setOgImage] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const postParam = searchParams.get("post");
    const tokenParam = searchParams.get("token");

    if (tokenParam) {
      setToken(tokenParam);
      apiClient.setToken(tokenParam);
    }

    if (postParam && postParam !== "new") {
      setPostId(postParam);
      loadPost(postParam);
    } else {
      setLoading(false);
    }
  }, [searchParams]);

  const loadPost = async (id: string) => {
    try {
      const response: any = await apiClient.get(`/admin/posts/${id}`);
      const post = response.data.post;

      setTitle(post.title || "");
      setSlug(post.slug || "");
      setExcerpt(post.excerpt || "");
      setStatus(post.status || "draft");
      setCategoryId(post.category_id?.toString() || "");

      // Load SEO & Social
      const seo = post.seo || {};
      const social = post.social || {};
      setSeoTitle(seo.title || "");
      setSeoDescription(seo.description || "");
      setSeoKeywords(seo.keywords || "");
      setOgTitle(social.og_title || "");
      setOgDescription(social.og_description || "");
      setOgImage(social.og_image_url || "");

      if (post.content) {
        try {
          const parsed = typeof post.content === "string" ? JSON.parse(post.content) : post.content;
          // Imported posts often have blocks without an id — Puck can't select/edit those
          // (the Content Editor's CKEditor never opens), so give every block an id.
          setData(migratePuckData(parsed));
        } catch (e) {
          console.error("Failed to parse content:", e);
          setData({ content: [], root: {} });
        }
      }
    } catch (error) {
      console.error("Failed to load post:", error);
      setMessage({ type: "error", text: "Failed to load post content" });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      alert("Please enter a title");
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const content = JSON.stringify(data);
      const payload: any = {
        title,
        slug: slug || title.toLowerCase().replace(/\s+/g, "-"),
        status,
        excerpt,
        content,
        reading_time_minutes: Math.ceil(content.split(" ").length / 200),
        seo: {
          title: seoTitle,
          description: seoDescription,
          keywords: seoKeywords,
        },
        social: {
          og_title: ogTitle,
          og_description: ogDescription,
          og_image_url: ogImage,
        }
      };

      if (categoryId) {
        payload.category_id = parseInt(categoryId);
      }

      let response: any;
      if (postId && postId !== "new") {
        response = await apiClient.put(`/admin/posts/${postId}`, payload);
      } else {
        try {
          response = await apiClient.post("/admin/posts", payload);
          const savedPost = response.data.post;
          setPostId(savedPost.id.toString());
          const newUrl = `/post-builder?post=${savedPost.id}&token=${token}`;
          window.history.replaceState({}, "", newUrl);
        } catch (postError: any) {
          const currentSlug = slug || title.toLowerCase().replace(/\s+/g, "-");

          // ID Recovery Logic: If POST fails (Slug conflict or CORS Network Error), 
          // try to find the post by slug to recover the ID.
          if (postError.message === "Network Error" || postError.response?.status === 422) {
            const postsResponse: any = await apiClient.get("/admin/posts");
            const foundPost = postsResponse.data.posts.find((p: any) => p.slug === currentSlug);

            if (foundPost) {
              console.log("Recovered post ID from slug conflict/network error:", foundPost.id);
              setPostId(foundPost.id.toString());
              const newUrl = `/post-builder?post=${foundPost.id}&token=${token}`;
              window.history.replaceState({}, "", newUrl);
              // Now try updating the existing record
              response = await apiClient.put(`/admin/posts/${foundPost.id}`, payload);
            } else {
              throw postError; // Re-throw if we couldn't recover
            }
          } else {
            throw postError;
          }
        }
      }

      setMessage({
        type: "success",
        text: postId ? "Post updated successfully!" : "Post created successfully!",
      });

      const finalPost = response?.data?.post;
      if (window.opener && finalPost) {
        window.opener.postMessage({
          type: "post_saved",
          postId: finalPost.id,
          title: finalPost.title,
          slug: finalPost.slug,
        }, "*");
      }
    } catch (error: any) {
      console.error("Failed to save post:", error);
      setMessage({
        type: "error",
        text: error.response?.data?.message || error.message || "Failed to save post",
      });
    } finally {
      setSaving(false);
    }
  }, [title, slug, excerpt, status, categoryId, data, postId, token, seoTitle, seoDescription, seoKeywords, ogTitle, ogDescription, ogImage]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading post content...</p>
        </div>
      </div>
    );
  }

  const inputStyle = {
    width: '100%',
    padding: '8px 12px',
    border: '1px solid #e5e7eb',
    borderRadius: '6px',
    fontSize: '13px',
    marginBottom: '12px',
    outline: 'none',
    transition: 'border-color 0.2s',
  };

  const labelStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    fontSize: '11px',
    fontWeight: 'bold',
    color: '#6b7280',
    textTransform: 'uppercase',
    marginBottom: '6px',
    letterSpacing: '0.05em'
  } as const;

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f3f4f6', display: 'flex', flexDirection: 'column' }}>
      {/* Top Bar */}
      <div style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backgroundColor: 'white',
        borderBottom: '1px solid #e5e7eb',
        padding: '12px 24px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 1px 3px rgba(0,0,0,0.05)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            style={{
              padding: '8px',
              borderRadius: '8px',
              backgroundColor: sidebarOpen ? '#fef2f2' : '#f9fafb',
              border: '1px solid',
              borderColor: sidebarOpen ? '#fecaca' : '#e5e7eb',
              color: sidebarOpen ? '#dc2626' : '#6b7280',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'all 0.2s'
            }}
            title="Toggle Settings"
          >
            <Settings size={20} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              backgroundColor: '#dc2626',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '14px'
            }}>
              CV
            </div>
            <div>
              <h1 style={{ fontSize: '15px', fontWeight: '800', color: '#111827', margin: 0, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Crystal Valet</h1>
              <p style={{ fontSize: '10px', color: '#6b7280', margin: 0, fontWeight: '600' }}>POST BUILDER</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {message && (
            <span style={{
              padding: '6px 16px',
              borderRadius: '20px',
              fontSize: '12px',
              fontWeight: '600',
              backgroundColor: message.type === "success" ? '#dcfce7' : '#fee2e2',
              color: message.type === "success" ? '#166534' : '#991b1b',
              animation: 'fadeIn 0.3s ease-out'
            }}>
              {message.text}
            </span>
          )}

          <div style={{ display: 'flex', gap: '8px', borderLeft: '1px solid #e5e7eb', paddingLeft: '12px' }}>
            <button
              onClick={() => window.close()}
              style={{
                padding: '8px 16px',
                backgroundColor: 'transparent',
                border: 'none',
                color: '#6b7280',
                fontSize: '14px',
                fontWeight: '600',
                cursor: 'pointer',
                borderRadius: '8px',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#f9fafb'}
              onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              Close
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                padding: '8px 24px',
                backgroundColor: saving ? '#f87171' : '#dc2626',
                border: 'none',
                color: 'white',
                fontSize: '14px',
                fontWeight: '800',
                cursor: saving ? 'not-allowed' : 'pointer',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgba(220, 38, 38, 0.2)',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => !saving && (e.currentTarget.style.transform = 'translateY(-1px)')}
              onMouseOut={(e) => !saving && (e.currentTarget.style.transform = 'translateY(0)')}
            >
              {saving ? "Saving..." : (postId && postId !== "new" ? "Save Changes" : "Create Post")}
            </button>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Settings Sidebar */}
        <div style={{
          width: sidebarOpen ? '320px' : '0px',
          backgroundColor: 'white',
          borderRight: sidebarOpen ? '1px solid #e5e7eb' : 'none',
          overflowY: 'auto',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          opacity: sidebarOpen ? 1 : 0,
          visibility: sidebarOpen ? 'visible' : 'hidden'
        }}>
          <div style={{ padding: '24px', width: '320px' }}>
            <div style={{ marginBottom: '32px' }}>
              <h2 style={{ fontSize: '14px', fontWeight: '800', color: '#111827', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Type size={18} className="text-red-600" /> General Info
              </h2>

              <label style={labelStyle}>Post Title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter post title..."
                style={inputStyle}
              />

              <label style={labelStyle}><LinkIcon size={14} /> URL Slug</label>
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="post-url-slug"
                style={{ ...inputStyle, fontFamily: 'monospace', color: '#dc2626' }}
              />

              <label style={labelStyle}><FileText size={14} /> Excerpt</label>
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="Short summary of the post..."
                style={{ ...inputStyle, height: '80px', resize: 'none' }}
              />

              <label style={labelStyle}><Hash size={14} /> Category ID</label>
              <input
                type="text"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                placeholder="e.g. 1"
                style={inputStyle}
              />

              <label style={labelStyle}>Status</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                style={inputStyle}
              >
                <option value="draft">Draft (Private)</option>
                <option value="published">Published (Live)</option>
              </select>
            </div>

            <div style={{ marginBottom: '32px', padding: '20px', backgroundColor: '#f9fafb', borderRadius: '12px', border: '1px solid #f3f4f6' }}>
              <h2 style={{ fontSize: '14px', fontWeight: '800', color: '#111827', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Globe size={18} className="text-blue-600" /> SEO Metadata
              </h2>

              <label style={labelStyle}>Meta Title</label>
              <input
                type="text"
                value={seoTitle}
                onChange={(e) => setSeoTitle(e.target.value)}
                placeholder="SEO Title..."
                style={inputStyle}
              />

              <label style={labelStyle}>Meta Description</label>
              <textarea
                value={seoDescription}
                onChange={(e) => setSeoDescription(e.target.value)}
                placeholder="Search engine description..."
                style={{ ...inputStyle, height: '80px', resize: 'none' }}
              />

              <label style={labelStyle}>Keywords</label>
              <input
                type="text"
                value={seoKeywords}
                onChange={(e) => setSeoKeywords(e.target.value)}
                placeholder="keyword1, keyword2..."
                style={inputStyle}
              />
            </div>

            <div style={{ padding: '20px', background: 'linear-gradient(135deg, #fff 0%, #fef2f2 100%)', borderRadius: '12px', border: '1px solid #fee2e2' }}>
              <h2 style={{ fontSize: '14px', fontWeight: '800', color: '#111827', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Share2 size={18} className="text-pink-600" /> Social Sharing
              </h2>

              <label style={labelStyle}>OG Title</label>
              <input
                type="text"
                value={ogTitle}
                onChange={(e) => setOgTitle(e.target.value)}
                placeholder="Social share title..."
                style={inputStyle}
              />

              <label style={labelStyle}>OG Description</label>
              <textarea
                value={ogDescription}
                onChange={(e) => setOgDescription(e.target.value)}
                placeholder="Social share description..."
                style={{ ...inputStyle, height: '80px', resize: 'none' }}
              />

              <label style={labelStyle}>OG Image URL</label>
              <input
                type="text"
                value={ogImage}
                onChange={(e) => setOgImage(e.target.value)}
                placeholder="https://example.com/image.jpg"
                style={inputStyle}
              />
              {ogImage && (
                <div style={{ marginTop: '8px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e5e7eb' }}>
                  <img src={ogImage} alt="Social Preview" style={{ width: '100%', height: 'auto', display: 'block' }} />
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Puck Editor */}
        <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
          <Puck
            config={postPuckConfig}
            data={data}
            onChange={setData}
            onPublish={handleSave}
          />
        </div>
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        ::-webkit-scrollbar {
          width: 6px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: #e5e7eb;
          border-radius: 10px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #d1d5db;
        }
      `}} />
    </div>
  );
}

export default function PostBuilderPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <PostBuilderContent />
    </Suspense>
  );
}
