/**
 * Data Layer contract — every key GTM can read is declared here.
 * See docs/ANALYTICS_DATA_LAYER.md for the full variable/event reference.
 */

export type DataLayerPrimitive = string | number | boolean;
export type DataLayerValue =
  | DataLayerPrimitive
  | null
  | undefined
  | DataLayerObject
  | DataLayerValue[];
export interface DataLayerObject {
  [key: string]: DataLayerValue;
}

/** Page classifications used on this site (only types that actually exist). */
export type PageType =
  | "home"
  | "about"
  | "contact"
  | "enquiry"
  | "landing_page"
  | "blog_listing"
  | "blog_post"
  | "location_listing"
  | "location"
  | "site"
  | "booking"
  | "checkout"
  | "order_confirmation"
  | "payment_failed"
  | "order_status"
  | "login"
  | "account_dashboard"
  | "account_delete"
  | "not_found"
  | "admin";

/** What a page declares about itself. URL/title/language/canonical are read from the rendered DOM. */
export interface PageInfoInput {
  page_type: PageType;
  page_id?: string | number | null;
  page_category?: string | null;
  page_author?: string | null;
  /** Which renderer produced the page: "cms" (Puck), "fallback" (hard-coded), "app" (React screen). */
  page_template?: string | null;
  content_type?: string | null;
  /** Breadcrumb labels from root to current page, e.g. ["Home", "Blog", "Post title"]. */
  breadcrumb?: string[] | null;
}

/** `page` object pushed with every `page_data` event. */
export interface PageData extends DataLayerObject {
  page_type: PageType;
  page_title: string;
  page_url: string;
  page_path: string;
  page_language: string;
  canonical_url?: string;
  page_id?: string;
  page_category?: string;
  page_author?: string;
  page_template?: string;
  content_type?: string;
  breadcrumb?: string;
}

export interface ArticleData extends DataLayerObject {
  article_id: string;
  article_title: string;
  article_category?: string;
  article_author?: string;
  article_published_date?: string;
  article_modified_date?: string;
  /** Comma-separated tag names. */
  article_tags?: string;
  article_word_count?: number;
}

export interface LocationData extends DataLayerObject {
  location_id?: string;
  location_name: string;
  location_slug?: string;
}

export interface SiteData extends DataLayerObject {
  site_id: string;
  site_name: string;
  site_slug?: string;
  location_name?: string;
}

/** Page-scoped context objects. They are cleared on every page_data push so values never leak between pages. */
export interface PageContext {
  article?: ArticleData;
  location?: LocationData;
  site?: SiteData;
}

/** GA4 ecommerce item. */
export interface EcommerceItem extends DataLayerObject {
  item_id?: string;
  item_name: string;
  item_brand?: string;
  item_category?: string;
  item_category2?: string;
  item_list_id?: string;
  item_list_name?: string;
  location_id?: string;
  price?: number;
  discount?: number;
  index?: number;
  quantity: number;
}

export type FormId = "contact_general" | "enquiry_agent" | "enquiry_franchise";
