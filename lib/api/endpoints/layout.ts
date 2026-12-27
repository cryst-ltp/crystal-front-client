/**
 * Layout API Endpoints
 * GET /api/v1/layout
 * PUT /api/v1/layout/header
 * PUT /api/v1/layout/footer
 */

import apiClient from "../client";
import {
  ApiResponse,
  LayoutResponse,
  LayoutData,
  UpdateLayoutRequest,
  PuckData,
} from "../types/api";

export const layoutApi = {
  /**
   * Get layout data (header and footer) - Public endpoint
   */
  async getLayout(): Promise<ApiResponse<LayoutData>> {
    return apiClient.get<LayoutData>("/layout");
  },

  /**
   * Update header content - Requires authentication
   */
  async updateHeader(content: PuckData): Promise<ApiResponse<{ setting: { id: number; key: string; value: string } }>> {
    const data: UpdateLayoutRequest = { content };
    return apiClient.put<{ setting: { id: number; key: string; value: string } }>(
      "/layout/header",
      data
    );
  },

  /**
   * Update footer content - Requires authentication
   */
  async updateFooter(content: PuckData): Promise<ApiResponse<{ setting: { id: number; key: string; value: string } }>> {
    const data: UpdateLayoutRequest = { content };
    return apiClient.put<{ setting: { id: number; key: string; value: string } }>(
      "/layout/footer",
      data
    );
  },
};

export default layoutApi;
