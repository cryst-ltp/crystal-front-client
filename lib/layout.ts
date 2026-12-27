/**
 * Layout Service
 * Fetches header/footer Puck layout data from /settings/public
 */

import { layoutApi } from "@/lib/api/endpoints";
import { PuckData } from "@/lib/api/types/api";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

export interface LayoutContent {
  header: PuckData | null;
  footer: PuckData | null;
  /** `popup` flag from /settings/public — enables the app download popup */
  popup?: boolean;
}

function asBool(value: unknown): boolean {
  return value === true || value === 1 || value === "1" || value === "true";
}

function asPuckData(value: unknown): PuckData | null {
  if (!value) return null;
  
  let data: any = value;

  // Handle JSON string (if coming from a standard Laravel setting value)
  if (typeof value === "string") {
    try {
      data = JSON.parse(value);
    } catch (e) {
      console.error("[Layout] Failed to parse Puck data string:", e);
      return null;
    }
  }

  if (typeof data !== "object" || data === null) return null;

  // Support both { content: [] } and { data: { content: [] } }
  if (!data.content && data.data?.content) {
    data = data.data;
  }

  if (!Array.isArray(data.content)) {
    // If it's a valid object but missing content array, it might be an empty Puck state
    // But we usually want at least an empty array for content to be valid Puck data
    return null;
  }

  return data as PuckData;
}

export async function getLayoutData(): Promise<LayoutContent> {
  try {
    const response = await layoutApi.getLayout();
    const layout = (response as any).data?.layout ?? response.data;
    return {
      header: asPuckData(layout?.header),
      footer: asPuckData(layout?.footer),
    };
  } catch (error) {
    console.error("Failed to fetch layout data:", error);
    return { header: null, footer: null };
  }
}

export async function getLayoutDataServer(): Promise<LayoutContent> {
  try {
    const fetchUrl = `${API_BASE_URL}/settings/public`;
    console.log(`[Layout] Fetching from: ${fetchUrl}`);

    const response = await fetch(fetchUrl, {
      cache: "no-store",
    });

    if (!response.ok) {
      console.error(`[Layout] Failed to fetch settings: ${response.status}`);
      return { header: null, footer: null, popup: false };
    }

    const json = await response.json();
    
    // The API structure from user example:
    // { data: { settings: { ..., header_content, footer_content }, layout: { header, footer } } }
    
    // We prioritize layout.header/footer if available, then settings.header_content/footer_content
    const layout = json.data?.layout;
    const settings = json.data?.settings;

    const rawHeader = layout?.header ?? settings?.header_content;
    const rawFooter = layout?.footer ?? settings?.footer_content;

    // Log for debugging
    if (!rawHeader) console.warn("[Layout] Header content missing in API response");
    if (!rawFooter) console.warn("[Layout] Footer content missing in API response");

    return {
      header: asPuckData(rawHeader),
      footer: asPuckData(rawFooter),
      popup: asBool(json.data?.popup ?? settings?.popup ?? json.popup),
    };
  } catch (error) {
    console.error("[Layout] CRITICAL FETCH ERROR:", error);
    return { header: null, footer: null, popup: false };
  }
}

export async function updateHeader(content: PuckData): Promise<boolean> {
  try {
    await layoutApi.updateHeader(content);
    return true;
  } catch (error) {
    console.error("Failed to update header:", error);
    return false;
  }
}

export async function updateFooter(content: PuckData): Promise<boolean> {
  try {
    await layoutApi.updateFooter(content);
    return true;
  } catch (error) {
    console.error("Failed to update footer:", error);
    return false;
  }
}

export { API_BASE_URL };
