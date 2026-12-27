/**
 * Sites API Endpoints
 * GET /api/v1/sites
 * GET /api/v1/sites/{id}
 * GET /api/v1/sites/{id}/time-slots
 */

import apiClient from "../client";
import {
  ApiResponse,
  SitesResponse,
  SiteDetailResponse,
} from "../types/api";

export const sitesApi = {
  /**
   * Get all sites grouped by location
   */
  async getSites(): Promise<ApiResponse<SitesResponse>> {
    return apiClient.get<SitesResponse>("/sites");
  },

  /**
   * Get single site details and products
   */
  async getSite(id: number, date?: string): Promise<ApiResponse<SiteDetailResponse>> {
    const params = date ? `?date=${date}` : "";
    return apiClient.get<SiteDetailResponse>(`/sites/${id}${params}`);
  },

  /**
   * Get site time slots for a specific date
   */
  async getTimeSlots(id: number, date: string): Promise<ApiResponse<{ site_id: number; date: string; time_slots: string[] }>> {
    return apiClient.get(`/sites/${id}/time-slots?date=${date}`);
  },
};

export default sitesApi;
