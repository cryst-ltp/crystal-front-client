/**
 * Puck Editor Page
 * Visual editor for creating/editing pages with Puck
 */

"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { Puck } from "@measured/puck";
import { pagesApi } from "@/lib/api/endpoints";
import { Page, CreatePageRequest, UpdatePageRequest } from "@/lib/api/types/api";
import { puckConfig } from "@/lib/puck/config";
import { PuckData } from "@/lib/puck/types";
import { useAuth } from "@/hooks/useAuth";

export default function PageEditorPage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [page, setPage] = useState<Page | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [data, setData] = useState<PuckData>({ content: [], root: {} });
  const [error, setError] = useState<string | null>(null);

  const pageId = params.id as string | undefined;
  const isNew = !pageId;

  // Check permission
  useEffect(() => {
    if (!hasPermission("pages.manage")) {
      alert("You don't have permission to manage pages");
      router.push("/admin/dashboard");
    }
  }, [hasPermission, router]);

  // Load existing page
  useEffect(() => {
    async function loadPage() {
      if (!pageId) {
        setLoading(false);
        return;
      }

      try {
        const response = await pagesApi.adminGetPage(parseInt(pageId));
        const pageData = response.data.page;
        setPage(pageData);
        setTitle(pageData.title);
        setSlug(pageData.slug);
        setStatus(pageData.status as "draft" | "published");

        // Parse Puck content
        if (pageData.content) {
          try {
            const parsed = JSON.parse(pageData.content);
            setData(parsed);
          } catch {
            setData({ content: [], root: {} });
          }
        }
      } catch (err) {
        setError("Failed to load page");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadPage();
  }, [pageId]);

  // Save page
  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      alert("Please enter a title");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const content = JSON.stringify(data);

      const pageData: CreatePageRequest | UpdatePageRequest = {
        title,
        slug: slug || title.toLowerCase().replace(/\s+/g, "-"),
        status,
        content,
        template: "puck",
      };

      if (isNew) {
        await pagesApi.createPage(pageData as CreatePageRequest);
      } else {
        await pagesApi.updatePage(parseInt(pageId!), pageData as UpdatePageRequest);
      }

      // Show success and redirect
      alert(isNew ? "Page created successfully!" : "Page updated successfully!");
      router.push("/admin/pages");
    } catch (err) {
      setError("Failed to save page. Please try again.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  }, [title, slug, status, data, isNew, pageId, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading editor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="text-gray-600 hover:text-gray-900"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Page Title"
              className="text-xl font-bold text-gray-900 border-none focus:ring-0 px-0 py-1 w-64"
            />
            <div className="flex items-center gap-2 mt-1">
              <input
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                placeholder="slug"
                className="text-sm text-gray-500 border-none focus:ring-0 px-0 py-0 w-48 font-mono"
              />
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "draft" | "published")}
                className="text-sm border border-gray-300 rounded px-2 py-0.5"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {error && (
            <span className="text-sm text-red-600">{error}</span>
          )}
          <button
            onClick={() => router.push("/admin/pages")}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-bold rounded-lg transition-colors"
          >
            {saving ? "Saving..." : isNew ? "Create Page" : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Puck Editor */}
      <Puck
        config={puckConfig}
        data={data}
        onChange={setData}
        onPublish={handleSave}
      />
    </div>
  );
}
