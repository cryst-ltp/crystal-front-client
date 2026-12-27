/**
 * Admin Dashboard Page
 */

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { pagesApi, postsApi } from "@/lib/api/endpoints";
import { Page, Post } from "@/lib/api/types/api";
import { formatDate } from "@/lib/utils/helpers";

interface DashboardStats {
  totalPages: number;
  publishedPages: number;
  totalPosts: number;
  publishedPosts: number;
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({
    totalPages: 0,
    publishedPages: 0,
    totalPosts: 0,
    publishedPosts: 0,
  });
  const [recentPages, setRecentPages] = useState<Page[]>([]);
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [pagesRes, postsRes] = await Promise.all([
          pagesApi.adminGetPages({ perPage: 5 }).catch(() => null),
          postsApi.adminGetPosts({ perPage: 5 }).catch(() => null),
        ]);

        const pages = pagesRes?.data.pages || [];
        const posts = postsRes?.data.items || [];

        setStats({
          totalPages: pages.length,
          publishedPages: pages.filter((p) => p.status === "published").length,
          totalPosts: posts.length,
          publishedPosts: posts.filter((p) => p.status === "published").length,
        });

        setRecentPages(pages.slice(0, 5));
        setRecentPosts(posts.slice(0, 5));
      } catch (error) {
        console.error("Failed to load dashboard:", error);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Pages"
          value={stats.totalPages}
          published={stats.publishedPages}
          href="/admin/pages"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          }
        />
        <StatCard
          title="Total Posts"
          value={stats.totalPosts}
          published={stats.publishedPosts}
          href="/admin/posts"
          icon={
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-9-3h3m2 3h3" />
            </svg>
          }
        />
      </div>

      {/* Recent Pages */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Recent Pages</h2>
          <Link
            href="/admin/pages"
            className="text-sm text-red-600 hover:text-red-700 font-medium"
          >
            View All →
          </Link>
        </div>
        <div className="divide-y divide-gray-200">
          {recentPages.length > 0 ? (
            recentPages.map((page) => (
              <div
                key={page.id}
                className="px-6 py-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div>
                  <Link
                    href={`/admin/pages/${page.id}/edit`}
                    className="font-medium text-gray-900 hover:text-red-600"
                  >
                    {page.title}
                  </Link>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatDate(page.updated_at)} •{" "}
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-xs font-medium",
                        page.status === "published"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      )}
                    >
                      {page.status}
                    </span>
                  </p>
                </div>
                <Link
                  href={`/admin/pages/${page.id}/edit`}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            ))
          ) : (
            <div className="px-6 py-12 text-center text-gray-500">
              No pages yet.{" "}
              <Link href="/admin/pages/new" className="text-red-600 hover:underline">
                Create your first page
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Recent Posts */}
      <div className="bg-white rounded-xl shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Recent Posts</h2>
          <Link
            href="/admin/posts"
            className="text-sm text-red-600 hover:text-red-700 font-medium"
          >
            View All →
          </Link>
        </div>
        <div className="divide-y divide-gray-200">
          {recentPosts.length > 0 ? (
            recentPosts.map((post) => (
              <div
                key={post.id}
                className="px-6 py-4 flex items-center justify-between hover:bg-gray-50"
              >
                <div>
                  <Link
                    href={`/admin/posts/${post.id}/edit`}
                    className="font-medium text-gray-900 hover:text-red-600"
                  >
                    {post.title}
                  </Link>
                  <p className="text-sm text-gray-500 mt-1">
                    {formatDate(post.updated_at)} •{" "}
                    <span
                      className={cn(
                        "px-2 py-0.5 rounded-full text-xs font-medium",
                        post.status === "published"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      )}
                    >
                      {post.status}
                    </span>
                  </p>
                </div>
                <Link
                  href={`/admin/posts/${post.id}/edit`}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            ))
          ) : (
            <div className="px-6 py-12 text-center text-gray-500">
              No posts yet.{" "}
              <Link href="/admin/posts/new" className="text-red-600 hover:underline">
                Create your first post
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

function StatCard({
  title,
  value,
  published,
  href,
  icon,
}: {
  title: string;
  value: number;
  published: number;
  href: string;
  icon: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-red-100 rounded-xl flex items-center justify-center text-red-600">
          {icon}
        </div>
        <span className="text-3xl font-black text-gray-900">{value}</span>
      </div>
      <h3 className="text-sm font-medium text-gray-600">{title}</h3>
      <p className="text-xs text-gray-500 mt-1">{published} published</p>
    </Link>
  );
}
