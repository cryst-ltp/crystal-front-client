/**
 * API Response Types
 * Based on Laravel API v1 specification
 */

export interface ApiResponse<T = unknown> {
  message: string;
  data: T;
}

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  perPage: number;
  totalPages: number;
}

// Auth Types
export interface User {
  id: number;
  name: string;
  email: string;
  roles: string[];
  created_at: string;
  updated_at: string;
}

export interface AuthTokens {
  token_type: string;
  access_token: string;
  user: User;
}

export interface LoginRequest {
  email: string;
  password: string;
  device_name: string;
}

// SEO Types
export interface SEODetails {
  title?: string;
  description?: string;
  keywords?: string;
  canonical_url?: string;
  is_noindex?: boolean;
  is_nofollow?: boolean;
  schema_markup?: Record<string, unknown>;
}

export interface SocialMeta {
  og_title?: string;
  og_description?: string;
  og_image_url?: string;
  twitter_title?: string;
  twitter_description?: string;
  twitter_image_url?: string;
}

// Post Types
export interface PostCategory {
  id: number;
  name: string;
  slug: string;
}

export interface PostTag {
  id: number;
  name: string;
  slug: string;
}

export interface Post {
  id: number;
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
  excerpt: string;
  content: string;
  published_at: string;
  featured_image_url?: string;
  reading_time_minutes: number;
  seo: SEODetails;
  social: SocialMeta;
  category: PostCategory;
  tags: PostTag[];
  author: User;
  created_at: string;
  updated_at: string;
}

export interface CreatePostRequest {
  title: string;
  slug: string;
  status: "draft" | "published";
  excerpt: string;
  content: string;
  category_id: number;
  tag_ids?: number[];
  published_at?: string;
  featured_image_url?: string;
  reading_time_minutes?: number;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  canonical_url?: string;
  og_title?: string;
  og_description?: string;
  og_image_url?: string;
  twitter_title?: string;
  twitter_description?: string;
  twitter_image_url?: string;
  is_noindex?: boolean;
  is_nofollow?: boolean;
  schema_markup?: Record<string, unknown>;
  extras?: Record<string, unknown>;
}

export interface UpdatePostRequest extends Partial<CreatePostRequest> {}

// Page Types
export interface Page {
  id: number;
  template: string;
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
  content: string;
  excerpt?: string;
  extras: Record<string, unknown>;
  published_at: string;
  seo: SEODetails;
  social: SocialMeta;
  revision_count: number;
  author: User;
  created_at: string;
  updated_at: string;
}

export interface CreatePageRequest {
  template?: string;
  title: string;
  slug: string;
  status: "draft" | "published";
  content: string;
  extras?: Record<string, unknown>;
  published_at?: string;
  seo_title?: string;
  seo_description?: string;
  seo_keywords?: string;
  canonical_url?: string;
  og_title?: string;
  og_description?: string;
  og_image_url?: string;
  is_noindex?: boolean;
  is_nofollow?: boolean;
  schema_markup?: Record<string, unknown>;
}

export interface UpdatePageRequest extends Partial<CreatePageRequest> {}

// Site Types
export interface SiteSchedule {
  monday: { from: string; to: string };
  tuesday: { from: string; to: string };
  wednesday: { from: string; to: string };
  thursday: { from: string; to: string };
  friday: { from: string; to: string };
  saturday: { from: string; to: string };
  sunday: { from: string; to: string };
}

export interface Site {
  id: number;
  name: string;
  slug: string;
  address?: string;
  contact_phone?: string;
  contact_email?: string;
  navigation_title?: string;
  schedule?: SiteSchedule;
  closed_dates?: string[];
  time_slots?: string[];
}

export interface SiteLocation {
  id: number;
  name: string;
  url_prefix: string;
  sites: Site[];
}

export interface SiteProduct {
  id: number;
  name: string;
  price: number;
  duration: number;
  image?: string;
  video?: string;
  product: {
    id: number;
    name: string;
    description: string;
    category: string;
  };
}

export interface GiftVoucher {
  id: number;
  name: string;
  price: number;
  duration: number | null;
  image?: string;
  video?: string;
  product: {
    id: number;
    name: string;
    description: string;
    category: string;
  };
}

export interface SitesResponse {
  locations: SiteLocation[];
  gift_vouchers: GiftVoucher[];
}

export interface SiteDetailResponse {
  site: Site;
  site_products: SiteProduct[];
}

// Checkout Types
export interface CheckoutPreview {
  site_product_id: number;
  name: string;
  price: number;
  voucher_message?: string;
}

export interface CheckoutCalculation {
  site_product_id: number;
  subtotal: number;
  discount: number;
  total: number;
  applied_discount?: string;
}

// Order Types
export interface Order {
  id: number;
  total: number;
  discount: number;
  payment_method: string;
  status: string;
  paid: boolean;
  site_id: number;
  site_product_id: number;
  updated_at: string;
}

export interface PaymentInfo {
  session_id?: string;
  redirect_url?: string;
  payment_url?: string;
  status?: string;
  /** Stripe PaymentIntent secret — required for the Apple Pay (Express Checkout) flow. */
  client_secret?: string | null;
}

export interface OrderResponse {
  order: Order;
  payment?: PaymentInfo;
}

// Cancellation Types
export interface CancellationRequest {
  id: number;
  order_id: number;
  action: "cancel" | "rebook";
  status: string;
  refund_percentage?: number;
  refund_amount?: number;
  penalty_percentage?: number;
  penalty_amount?: number;
  requested_at: string;
}

// ─── Customer Auth Types ──────────────────────────────────────────────────────

export interface CustomerOtpLoginRequest {
  email: string;
}

export interface CustomerOtpVerifyRequest {
  email: string;
  otp: string;
}

export interface CustomerUser {
  id: number;
  name?: string;
  email: string;
  phone?: string;
  created_at?: string;
}

/** The verify endpoint may return different shapes; we handle all of them. */
export interface CustomerAuthResponse {
  token?: string;
  access_token?: string;
  user?: CustomerUser;
  message?: string;
  data?: {
    token?: string;
    access_token?: string;
    user?: CustomerUser;
  };
}

// ─── Layout Types ─────────────────────────────────────────────────────────────

export interface LayoutSetting {
  id: number;
  key: string;
  group: string;
  type: string;
  value: string;
  is_public: boolean;
  content?: Array<{ props?: Record<string, unknown> }>;
  props?: Record<string, unknown>;
  [key: string]: unknown;
}

export interface LayoutData {
  header: LayoutSetting | null;
  footer: LayoutSetting | null;
}

export interface LayoutResponse {
  message: string;
  data: LayoutData;
}

export interface UpdateLayoutRequest {
  content: unknown;
}

export interface PuckData {
  root?: {
    readOnly?: { title?: boolean };
    props?: { title?: string; [key: string]: unknown };
    [key: string]: unknown;
  };
  content?: PuckContentItem[];
  [key: string]: unknown;
}

export interface PuckContentItem {
  type: string;
  props: Record<string, unknown>;
  content?: PuckContentItem[];
}

// Navigation Types
export interface NavItem {
  id: string;
  label: string;
  href?: string;
  target?: "_self" | "_blank";
  children?: NavItem[];
  icon?: string;
}

export interface NavMenu {
  items: NavItem[];
}

// ─── Customer Order Types ─────────────────────────────────────────────────────

export interface CustomerOrder {
  id: number;
  location?: string;
  branch?: string;
  site?: string;
  address?: string;
  service_name?: string;
  service?: string;
  package?: string;
  name?: string;
  total?: number | string;
  amount?: number | string;
  price?: number | string;
  status?: string;
  order_status?: string;
  created_at?: string;
}

// ─── Customer Profile Types ───────────────────────────────────────────────────

export interface CustomerProfileUser {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  photo?: string | null;
  roles?: string[];
}

export interface CustomerProfileData {
  user: CustomerProfileUser;
  must_change_password: number;
  total_orders: number;
  total_expense: number;
  total_cancelled: number;
}

export interface CustomerProfileResponse {
  data: CustomerProfileData;
}

export interface UpdateCustomerProfileRequest {
  name?: string;
  phone?: string;
  address?: string;
}
