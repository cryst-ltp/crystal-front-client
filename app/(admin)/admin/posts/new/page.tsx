/**
 * New Post - Redirect to Editor
 */

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function NewPostPage() {
  const router = useRouter();

  useEffect(() => {
    router.push("/admin/posts/new");
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-600">Opening editor...</p>
      </div>
    </div>
  );
}
