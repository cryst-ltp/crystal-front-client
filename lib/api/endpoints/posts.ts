/**
 * Posts API Endpoints
 * POST /api/v1/admin/posts
 * GET /api/v1/admin/posts
 * PUT/PATCH /api/v1/admin/posts/{id}
 * DELETE /api/v1/admin/posts/{id}
 * GET /api/v1/posts (public)
 */

import apiClient from "../client";
import {
  ApiResponse,
  Post,
  CreatePostRequest,
  UpdatePostRequest,
  PaginatedResponse,
} from "../types/api";

interface PostsQuery {
  page?: number;
  perPage?: number;
  status?: "draft" | "published" | "archived";
  category?: string;
  tag?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const postsApi = {
  /**
   * Get all posts (public endpoint)
   */
  async getPosts(query?: PostsQuery): Promise<ApiResponse<PaginatedResponse<Post>>> {
    const params = new URLSearchParams();
    
    if (query?.page) params.append("page", query.page.toString());
    if (query?.perPage) params.append("per_page", query.perPage.toString());
    if (query?.status) params.append("status", query.status);
    if (query?.category) params.append("category", query.category);
    if (query?.tag) params.append("tag", query.tag);
    if (query?.search) params.append("search", query.search);
    if (query?.sortBy) params.append("sort_by", query.sortBy);
    if (query?.sortOrder) params.append("sort_order", query.sortOrder);

    const queryString = params.toString();
    const url = queryString ? `/posts?${queryString}` : "/posts";
    
    return apiClient.get<PaginatedResponse<Post>>(url);
  },

  /**
   * Get single post by slug (public)
   */
  async getPostBySlug(slug: string): Promise<ApiResponse<{ post: Post }>> {
    return apiClient.get<{ post: Post }>(`/posts/${slug}`);
  },

  /**
   * Get all posts (admin endpoint with full data)
   */
  async adminGetPosts(query?: PostsQuery): Promise<ApiResponse<PaginatedResponse<Post>>> {
    const params = new URLSearchParams();
    
    if (query?.page) params.append("page", query.page.toString());
    if (query?.perPage) params.append("per_page", query.perPage.toString());
    if (query?.status) params.append("status", query.status);
    if (query?.category) params.append("category", query.category);
    if (query?.tag) params.append("tag", query.tag);
    if (query?.search) params.append("search", query.search);

    const queryString = params.toString();
    const url = queryString ? `/admin/posts?${queryString}` : "/admin/posts";
    
    return apiClient.get<PaginatedResponse<Post>>(url);
  },

  /**
   * Get single post by ID (admin)
   */
  async adminGetPost(id: number): Promise<ApiResponse<{ post: Post }>> {
    return apiClient.get<{ post: Post }>(`/admin/posts/${id}`);
  },

  /**
   * Create new post
   */
  async createPost(data: CreatePostRequest): Promise<ApiResponse<{ post: Post }>> {
    return apiClient.post<{ post: Post }>("/admin/posts", data);
  },

  /**
   * Update existing post (full update)
   */
  async updatePost(
    id: number,
    data: UpdatePostRequest
  ): Promise<ApiResponse<{ post: Post }>> {
    return apiClient.put<{ post: Post }>(`/admin/posts/${id}`, data);
  },

  /**
   * Partially update existing post
   */
  async patchPost(
    id: number,
    data: Partial<UpdatePostRequest>
  ): Promise<ApiResponse<{ post: Post }>> {
    return apiClient.patch<{ post: Post }>(`/admin/posts/${id}`, data);
  },

  /**
   * Delete post
   */
  async deletePost(id: number): Promise<ApiResponse<null>> {
    return apiClient.delete<null>(`/admin/posts/${id}`);
  },

  /**
   * Get post categories
   */
  async getCategories(): Promise<ApiResponse<{ categories: Array<{ id: number; name: string; slug: string }> }>> {
    return apiClient.get("/admin/posts/categories");
  },

  /**
   * Get post tags
   */
  async getTags(): Promise<ApiResponse<{ tags: Array<{ id: number; name: string; slug: string }> }>> {
    return apiClient.get("/admin/posts/tags");
  },
};

export default postsApi;
