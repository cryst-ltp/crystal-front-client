/**
 * Layout Editor Page
 * Edit Header and Footer using Puck editor
 */

"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Puck, Data } from "@measured/puck";
import { puckConfig } from "@/lib/puck/config";
import { layoutApi } from "@/lib/api/endpoints/layout";
import apiClient from "@/lib/api/client";
import { migratePuckData } from "@/components/puck/editor/migrate";
import { Settings, X, Layout, Save } from "lucide-react";

type LayoutType = "header" | "footer";

const DEFAULT_HEADER_DATA: Data = {
  root: { props: {} },
  content: [],
};

const DEFAULT_FOOTER_DATA: Data = {
  root: { props: {} },
  content: [],
};

function LayoutEditorContent() {
  const searchParams = useSearchParams();

  const [layoutType, setLayoutType] = useState<LayoutType | null>(null);
  const [data, setData] = useState<Data>(DEFAULT_HEADER_DATA);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const mode = searchParams.get("mode");
    const type = searchParams.get("type");
    const contentParam = searchParams.get("content");
    const tokenParam = searchParams.get("token");

    if (mode !== "layout") {
      setLoading(false);
      return;
    }

    const resolvedType = type === "header" || type === "footer" ? type : null;
    if (resolvedType) setLayoutType(resolvedType);

    if (tokenParam) {
      setToken(tokenParam);
      apiClient.setToken(tokenParam);
    }

    const loadContent = async () => {
      if (contentParam) {
        try {
          const parsed = typeof contentParam === "string" ? JSON.parse(decodeURIComponent(contentParam)) : contentParam;
          if (parsed && (parsed.content || parsed.root)) {
            setData(migratePuckData(parsed));
          }
        } catch (e) {
          console.error("Failed to parse content param:", e);
        }
        setLoading(false);
        return;
      }

      if (resolvedType) {
        try {
          console.log(`[Editor] Fetching ${resolvedType} data...`);
          const response = await layoutApi.getLayout();
          
          // Be robust: check both setting.value and the raw setting object
          // Also look for settings.header_content/footer_content like in lib/layout.ts
          const rawData: any = response.data;
          const layout = rawData?.layout;
          const settings = rawData?.settings;
          
          let setting = resolvedType === "header" 
            ? (layout?.header ?? settings?.header_content ?? rawData?.header) 
            : (layout?.footer ?? settings?.footer_content ?? rawData?.footer);

          if (!setting) {
             console.warn(`[Editor] No ${resolvedType} data found in response:`, rawData);
             setLoading(false);
             return;
          }

          let puckData = null;

          // Robust parsing logic similar to lib/layout.ts
          if (typeof setting === "string") {
            try {
              puckData = JSON.parse(setting);
            } catch (e) {
              console.error("[Editor] Failed to parse setting string:", e);
            }
          } else if (setting && typeof setting === "object") {
            // Handle { value: "..." } or direct Puck data
            if (setting.value) {
                try {
                    puckData = typeof setting.value === "string" ? JSON.parse(setting.value) : setting.value;
                } catch (e) {
                    console.error("[Editor] Failed to parse setting.value:", e);
                }
            } else {
                puckData = setting;
            }
          }
          
          // Final normalization: if it has data.content, use that
          if (puckData?.data?.content) {
            puckData = puckData.data;
          }

          if (puckData && (puckData.content || puckData.root)) {
            console.log(`[Editor] ${resolvedType} data loaded successfully`);
            setData(migratePuckData(puckData));
          } else {
             console.warn(`[Editor] ${resolvedType} data missing content/root:`, puckData);
          }
        } catch (e) {
          console.error("Failed to fetch layout from API:", e);
        }
      }

      setLoading(false);
    };

    loadContent();
  }, [searchParams]);

  const handleSave = useCallback(async (publishedData?: Data) => {
    if (!layoutType) return;

    const dataToSave = publishedData || data;
    setSaving(true);
    setMessage(null);

    try {
      if (layoutType === "header") {
        await layoutApi.updateHeader(dataToSave);
      } else {
        await layoutApi.updateFooter(dataToSave);
      }

      setMessage({ type: "success", text: `${layoutType === "header" ? "Header" : "Footer"} saved successfully!` });

      fetch("/api/revalidate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: "/" }),
      }).catch(() => {});

      if (window.opener) {
        window.opener.postMessage({
          type: "layout_saved",
          layoutType,
        }, "*");
      }
    } catch (error: any) {
      console.error("Save error:", error);
      setMessage({
        type: "error",
        text: error.response?.data?.message || error.message || "Failed to save"
      });
    } finally {
      setSaving(false);
    }
  }, [layoutType, data]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!layoutType) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center max-w-md p-8 bg-white rounded-xl shadow-lg">
          <Layout className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-xl font-bold text-gray-900 mb-2">Invalid Editor Mode</h1>
          <p className="text-gray-600">
            This editor is for layout editing only. Use the query parameters:
            <code className="block bg-gray-100 p-2 rounded mt-2 text-sm">
              ?mode=layout&amp;type=header|footer&amp;content={'{JSON}'}
            </code>
          </p>
          <button
            onClick={() => window.close()}
            className="mt-4 px-4 py-2 bg-gray-900 text-white rounded-lg hover:bg-gray-800"
          >
            Close Window
          </button>
        </div>
      </div>
    );
  }

  const layoutTitle = layoutType === "header" ? "Header" : "Footer";
  const isHeader = layoutType === "header";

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
              backgroundColor: sidebarOpen ? (isHeader ? '#eff6ff' : '#f5f3ff') : '#f9fafb',
              border: '1px solid',
              borderColor: sidebarOpen ? (isHeader ? '#bfdbfe' : '#ddd6fe') : '#e5e7eb',
              color: sidebarOpen ? (isHeader ? '#2563eb' : '#7c3aed') : '#6b7280',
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
              backgroundColor: isHeader ? '#2563eb' : '#7c3aed',
              borderRadius: '8px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontWeight: 'bold',
              fontSize: '14px'
            }}>
              {layoutType === "header" ? "H" : "F"}
            </div>
            <div>
              <h1 style={{ fontSize: '15px', fontWeight: '800', color: '#111827', margin: 0, textTransform: 'uppercase', letterSpacing: '0.02em' }}>
                {layoutTitle} Editor
              </h1>
              <p style={{ fontSize: '10px', color: '#6b7280', margin: 0, fontWeight: '600' }}>
                Layout Configuration
              </p>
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
              onClick={() => handleSave()}
              disabled={saving}
              style={{
                padding: '8px 24px',
                backgroundColor: saving
                  ? '#9ca3af'
                  : isHeader
                    ? '#2563eb'
                    : '#7c3aed',
                border: 'none',
                color: 'white',
                fontSize: '14px',
                fontWeight: '800',
                cursor: saving ? 'not-allowed' : 'pointer',
                borderRadius: '8px',
                boxShadow: `0 4px 6px -1px rgba(${isHeader ? '37, 99, 235' : '124, 58, 237'}, 0.2)`,
                transition: 'all 0.2s',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onMouseOver={(e) => !saving && (e.currentTarget.style.transform = 'translateY(-1px)')}
              onMouseOut={(e) => !saving && (e.currentTarget.style.transform = 'translateY(0)')}
            >
              <Save size={16} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Info Sidebar */}
        {sidebarOpen && (
          <div style={{
            width: '300px',
            backgroundColor: 'white',
            borderRight: '1px solid #e5e7eb',
            overflowY: 'auto',
            padding: '24px'
          }}>
            <div style={{
              padding: '16px',
              backgroundColor: isHeader ? '#eff6ff' : '#f5f3ff',
              borderRadius: '12px',
              border: `1px solid ${isHeader ? '#bfdbfe' : '#ddd6fe'}`
            }}>
              <h3 style={{
                fontSize: '14px',
                fontWeight: '800',
                color: isHeader ? '#1e40af' : '#5b21b6',
                marginBottom: '8px',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <Layout size={18} />
                Editing {layoutTitle}
              </h3>
              <p style={{
                fontSize: '12px',
                color: isHeader ? '#3b82f6' : '#8b5cf6',
                lineHeight: '1.5'
              }}>
                {layoutType === 'header'
                  ? 'The header appears at the top of every page. Edit the navigation, logo, and call-to-action buttons.'
                  : 'The footer appears at the bottom of every page. Edit the columns, links, and contact information.'}
              </p>
            </div>

            <div style={{ marginTop: '20px' }}>
              <h4 style={{
                fontSize: '11px',
                fontWeight: '700',
                color: '#6b7280',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '12px'
              }}>
                Available Components
              </h4>
              <ul style={{ fontSize: '12px', color: '#374151', lineHeight: '1.8' }}>
                {layoutType === 'header' ? (
                  <>
                    <li>• Header - Full header with nav</li>
                    <li>• ContentBlock - Text content</li>
                    <li>• ImageBlock - Images</li>
                  </>
                ) : (
                  <>
                    <li>• Footer - Full footer wrapper</li>
                    <li>• ContentBlock - Text content</li>
                    <li>• Divider - Section separator</li>
                    <li>• Spacing - Vertical spacing</li>
                  </>
                )}
              </ul>
            </div>

            <div style={{
              marginTop: '20px',
              padding: '16px',
              backgroundColor: '#f9fafb',
              borderRadius: '8px',
              border: '1px solid #e5e7eb'
            }}>
              <h4 style={{
                fontSize: '11px',
                fontWeight: '700',
                color: '#6b7280',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                marginBottom: '8px'
              }}>
                Tips
              </h4>
              <ul style={{ fontSize: '11px', color: '#6b7280', lineHeight: '1.6', listStyle: 'disc', paddingLeft: '16px' }}>
                <li>Drag components from the left panel</li>
                <li>Click components to edit their properties</li>
                <li>Use the save button to persist changes</li>
              </ul>
            </div>
          </div>
        )}

        {/* Puck Editor */}
        <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
          <Puck
            config={puckConfig}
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

export default function LayoutEditorPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <LayoutEditorContent />
    </Suspense>
  );
}
