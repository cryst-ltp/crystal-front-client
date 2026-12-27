"use client";

import { useEffect, useState } from "react";
import { layoutApi } from "@/lib/api/endpoints/layout";
import { LayoutData } from "@/lib/api/types/api";
import apiClient from "@/lib/api/client";
import { Layout, Edit3, CheckCircle, AlertCircle, RefreshCw } from "lucide-react";

export default function LayoutManagementPage() {
  const [layoutData, setLayoutData] = useState<LayoutData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchLayout = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await layoutApi.getLayout();
      setLayoutData(response.data);
    } catch {
      setError("Failed to load layout data. Check your connection.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLayout();

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === "layout_saved") {
        fetchLayout();
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, []);

  const handleEdit = (type: "header" | "footer") => {
    const token = apiClient.getTokenFromStorage();
    const params = new URLSearchParams({ mode: "layout", type });
    if (token) params.set("token", token);
    window.open(`/editor?${params.toString()}`, `layout_editor_${type}`);
  };

  const headerConfigured = !!layoutData?.header?.value;
  const footerConfigured = !!layoutData?.footer?.value;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Site Layout</h2>
          <p className="text-sm text-gray-500 mt-1">
            Edit the header and footer that appear on every page.
          </p>
        </div>
        <button
          onClick={fetchLayout}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        <LayoutCard
          title="Header"
          description="Navigation, logo, phone number, and CTA button shown at the top of every page."
          configured={headerConfigured}
          loading={loading}
          onEdit={() => handleEdit("header")}
          color="blue"
        />
        <LayoutCard
          title="Footer"
          description="Links, contact info, social icons, and copyright shown at the bottom of every page."
          configured={footerConfigured}
          loading={loading}
          onEdit={() => handleEdit("footer")}
          color="purple"
        />
      </div>

      <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-sm text-amber-800">
        <strong>Note:</strong> Changes saved in the editor are applied immediately. The public site
        caches layout data for up to 60 seconds.
      </div>
    </div>
  );
}

function LayoutCard({
  title,
  description,
  configured,
  loading,
  onEdit,
  color,
}: {
  title: string;
  description: string;
  configured: boolean;
  loading: boolean;
  onEdit: () => void;
  color: "blue" | "purple";
}) {
  const colors = {
    blue: {
      badge: configured ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600",
      button: "bg-blue-600 hover:bg-blue-700 focus:ring-blue-500",
      icon: "text-blue-600 bg-blue-50",
    },
    purple: {
      badge: configured ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600",
      button: "bg-purple-600 hover:bg-purple-700 focus:ring-purple-500",
      icon: "text-purple-600 bg-purple-50",
    },
  };

  const c = colors[color];

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${c.icon}`}>
          <Layout size={20} />
        </div>
        {!loading && (
          <span className={`flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full ${c.badge}`}>
            {configured ? (
              <><CheckCircle size={12} /> Configured</>
            ) : (
              <><AlertCircle size={12} /> Not configured</>
            )}
          </span>
        )}
      </div>

      <h3 className="text-base font-bold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 mb-6">{description}</p>

      <button
        onClick={onEdit}
        className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 ${c.button}`}
      >
        <Edit3 size={16} />
        Edit {title}
      </button>
    </div>
  );
}
