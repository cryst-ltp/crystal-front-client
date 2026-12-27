/**
 * Puck Editor Page for Posts
 * Visual editor for creating/editing blog posts with Puck
 */

"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { Puck, type Data } from "@measured/puck";
import "@measured/puck/puck.css";
import "@/components/puck/editor/builder.css";
import { migratePuckData } from "@/components/puck/editor/migrate";
import { postsApi } from "@/lib/api/endpoints";
import { Post, CreatePostRequest, UpdatePostRequest } from "@/lib/api/types/api";
import { postPuckConfig, type PostComponentMap } from "@/lib/puck/post-config";
import { useAuth } from "@/hooks/useAuth";

type PostEditorData = Data<PostComponentMap>;

function createContentBlock(content: string): PostEditorData {
  return {
    content: [
      {
        type: "ContentBlock",
        props: {
          id: "legacy-post-content",
          content,
          alignment: "left",
          maxWidth: "normal",
          fontSize: "16px",
          lineHeight: "1.6",
          textColor: "#0f172a",
        },
      },
    ],
    root: {},
  };
}

function parsePostContent(content: unknown): PostEditorData {
  let parsed = content;

  if (typeof content === "string") {
    try {
      parsed = JSON.parse(content);
    } catch {
      return createContentBlock(content);
    }
  }

  if (typeof parsed === "string") {
    return createContentBlock(parsed);
  }

  if (parsed && typeof parsed === "object") {
    const data = parsed as {
      content?: unknown;
      root?: unknown;
    };

    if (Array.isArray(data.content)) {
      return {
        ...(parsed as PostEditorData),
        content: data.content as PostEditorData["content"],
        root:
          data.root && typeof data.root === "object"
            ? (data.root as PostEditorData["root"])
            : {},
      };
    }

    if (typeof data.content === "string") {
      return createContentBlock(data.content);
    }
  }

  return createContentBlock("");
}

export default function PostEditorPage() {
  const router = useRouter();
  const params = useParams();
  const { hasPermission } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [status, setStatus] = useState<"draft" | "published">("draft");
  const [excerpt, setExcerpt] = useState("");
  const [data, setData] = useState<PostEditorData>({ content: [], root: {} });
  const [error, setError] = useState<string | null>(null);

  const postId = params.id as string | undefined;
  const isNew = !postId;

  // Check permission
  useEffect(() => {
    if (!hasPermission("posts.manage")) {
      alert("You don't have permission to manage posts");
      router.push("/admin/dashboard");
    }
  }, [hasPermission, router]);

  // Load existing post
  useEffect(() => {
    async function loadPost() {
      if (!postId) {
        setLoading(false);
        return;
      }

      try {
        const response = await postsApi.adminGetPost(parseInt(postId));
        const postData = response.data.post;
        setPost(postData);
        setTitle(postData.title);
        setSlug(postData.slug);
        setStatus(postData.status as "draft" | "published");
        setExcerpt(postData.excerpt);

        // migratePuckData gives id-less blocks (imported posts) an id so they can be selected and edited
        setData(migratePuckData(parsePostContent(postData.content)));
      } catch (err) {
        setError("Failed to load post");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadPost();
  }, [postId]);

  // Save post
  const handleSave = useCallback(async () => {
    if (!title.trim()) {
      alert("Please enter a title");
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const content = JSON.stringify(data);

      const postData: CreatePostRequest | UpdatePostRequest = {
        title,
        slug: slug || title.toLowerCase().replace(/\s+/g, "-"),
        status,
        excerpt,
        content,
        reading_time_minutes: Math.ceil(content.split(" ").length / 200),
      };

      if (isNew) {
        await postsApi.createPost(postData as CreatePostRequest);
      } else {
        await postsApi.updatePost(parseInt(postId!), postData as UpdatePostRequest);
      }

      // Show success and redirect
      alert(isNew ? "Post created successfully!" : "Post updated successfully!");
      router.push("/admin/posts");
    } catch (err) {
      setError("Failed to save post. Please try again.");
      console.error(err);
    } finally {
      setSaving(false);
    }
  }, [title, slug, status, excerpt, data, isNew, postId, router]);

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
              placeholder="Post Title"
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
            onClick={() => router.push("/admin/posts")}
            className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-bold rounded-lg transition-colors"
          >
            {saving ? "Saving..." : isNew ? "Create Post" : "Save Changes"}
          </button>
        </div>
      </div>

      {/* Excerpt Input */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <input
          type="text"
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Write a short excerpt..."
          className="w-full text-gray-700 border-none focus:ring-0 px-0 py-1"
        />
      </div>

      {/* Puck Editor */}
      <Puck
        config={postPuckConfig}
        data={data}
        onChange={setData}
        onPublish={handleSave}
      />
    </div>
  );
}
