/**
 * Zod Validation Schemas
 */

import { z } from "zod";

/**
 * Login schema
 */
export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  device_name: z.string().min(1, "Device name is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;

/**
 * Create Post schema
 */
export const createPostSchema = z.object({
  title: z.string().min(1, "Title is required").max(200),
  slug: z.string().min(1, "Slug is required").max(200),
  status: z.enum(["draft", "published"]),
  excerpt: z.string().max(500).optional(),
  content: z.string().min(1, "Content is required"),
  category_id: z.number().positive().optional(),
  tag_ids: z.array(z.number().positive()).optional(),
  published_at: z.string().optional(),
  featured_image_url: z.string().url().optional().or(z.literal("")),
  reading_time_minutes: z.number().positive().optional(),
  seo_title: z.string().max(60).optional(),
  seo_description: z.string().max(160).optional(),
  seo_keywords: z.string().optional(),
  canonical_url: z.string().url().optional().or(z.literal("")),
  og_title: z.string().max(60).optional(),
  og_description: z.string().max(160).optional(),
  og_image_url: z.string().url().optional().or(z.literal("")),
  twitter_title: z.string().max(70).optional(),
  twitter_description: z.string().max(200).optional(),
  twitter_image_url: z.string().url().optional().or(z.literal("")),
  is_noindex: z.boolean().optional(),
  is_nofollow: z.boolean().optional(),
  schema_markup: z.record(z.string(), z.unknown()).optional(),
  extras: z.record(z.string(), z.unknown()).optional(),
});

export type CreatePostInput = z.infer<typeof createPostSchema>;

/**
 * Update Post schema (all fields optional)
 */
export const updatePostSchema = createPostSchema.partial();

export type UpdatePostInput = z.infer<typeof updatePostSchema>;

/**
 * Create Page schema
 */
export const createPageSchema = z.object({
  template: z.string().optional(),
  title: z.string().min(1, "Title is required").max(200),
  slug: z.string().min(1, "Slug is required").max(200),
  status: z.enum(["draft", "published"]),
  content: z.string().min(1, "Content is required"),
  extras: z.record(z.string(), z.unknown()).optional(),
  published_at: z.string().optional(),
  seo_title: z.string().max(60).optional(),
  seo_description: z.string().max(160).optional(),
  seo_keywords: z.string().optional(),
  canonical_url: z.string().url().optional().or(z.literal("")),
  og_title: z.string().max(60).optional(),
  og_description: z.string().max(160).optional(),
  og_image_url: z.string().url().optional().or(z.literal("")),
  is_noindex: z.boolean().optional(),
  is_nofollow: z.boolean().optional(),
  schema_markup: z.record(z.string(), z.unknown()).optional(),
});

export type CreatePageInput = z.infer<typeof createPageSchema>;

/**
 * Update Page schema (all fields optional)
 */
export const updatePageSchema = createPageSchema.partial();

export type UpdatePageInput = z.infer<typeof updatePageSchema>;

/**
 * Valet Booking schema
 */
export const valetBookingSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number is too short"),
  entry_date: z.string(),
  entry_time: z.string(),
  site_product: z.number().positive(),
  payment_method: z.string().min(1),
  order_comments: z.string().optional(),
  coupon_code: z.string().optional(),
});

export type ValetBookingInput = z.infer<typeof valetBookingSchema>;

/**
 * Voucher Booking schema
 */
export const voucherBookingSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number is too short"),
  recipient_email: z.string().email("Invalid recipient email"),
  recipient_name: z.string().min(1, "Recipient name is required"),
  site_product: z.number().positive(),
  payment_method: z.string().min(1),
  voucher_message: z.string().min(1, "Voucher message is required"),
  order_comments: z.string().optional(),
  coupon_code: z.string().optional(),
});

export type VoucherBookingInput = z.infer<typeof voucherBookingSchema>;
