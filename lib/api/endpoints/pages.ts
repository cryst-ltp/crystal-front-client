/**
 * Pages API Endpoints
 * POST /api/v1/admin/pages
 * GET /api/v1/admin/pages
 * PUT/PATCH /api/v1/admin/pages/{id}
 * DELETE /api/v1/admin/pages/{id}
 * GET /api/v1/pages/{slug} (public)
 */

import apiClient from "../client";
import {
  ApiResponse,
  Page,
  CreatePageRequest,
  UpdatePageRequest,
} from "../types/api";

interface PagesQuery {
  page?: number;
  perPage?: number;
  status?: "draft" | "published" | "archived";
  template?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export const pagesApi = {
  /**
   * Get all pages (admin)
   */
  async adminGetPages(query?: PagesQuery): Promise<ApiResponse<{ pages: Page[] }>> {
    const params = new URLSearchParams();
    
    if (query?.page) params.append("page", query.page.toString());
    if (query?.perPage) params.append("per_page", query.perPage.toString());
    if (query?.status) params.append("status", query.status);
    if (query?.template) params.append("template", query.template);
    if (query?.search) params.append("search", query.search);
    if (query?.sortBy) params.append("sort_by", query.sortBy);
    if (query?.sortOrder) params.append("sort_order", query.sortOrder);

    const queryString = params.toString();
    const url = queryString ? `/admin/pages?${queryString}` : "/admin/pages";
    
    return apiClient.get<{ pages: Page[] }>(url);
  },

  /**
   * Get single page by ID (admin)
   */
  async adminGetPage(id: number): Promise<ApiResponse<{ page: Page }>> {
    return apiClient.get<{ page: Page }>(`/admin/pages/${id}`);
  },

  /**
   * Get single page by slug (public)
   */
  async getPageBySlug(slug: string): Promise<ApiResponse<{ page: Page }>> {
    return apiClient.get<{ page: Page }>(`/pages/${slug}`);
  },

  /**
   * Create new page
   */
  async createPage(data: CreatePageRequest): Promise<ApiResponse<{ page: Page }>> {
    return apiClient.post<{ page: Page }>("/admin/pages", data);
  },

  /**
   * Update existing page (full update)
   */
  async updatePage(
    id: number,
    data: UpdatePageRequest
  ): Promise<ApiResponse<{ page: Page }>> {
    return apiClient.put<{ page: Page }>(`/admin/pages/${id}`, data);
  },

  /**
   * Partially update existing page
   */
  async patchPage(
    id: number,
    data: Partial<UpdatePageRequest>
  ): Promise<ApiResponse<{ page: Page }>> {
    return apiClient.patch<{ page: Page }>(`/admin/pages/${id}`, data);
  },

  /**
   * Delete page
   */
  async deletePage(id: number): Promise<ApiResponse<null>> {
    return apiClient.delete<null>(`/admin/pages/${id}`);
  },

  /**
   * Get available page templates
   */
  async getTemplates(): Promise<ApiResponse<{ templates: Array<{ name: string; label: string }> }>> {
    return apiClient.get("/admin/pages/templates");
  },
};

export default pagesApi;
