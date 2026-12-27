/**
 * Authentication API Endpoints
 * POST /api/v1/auth/token
 * DELETE /api/v1/auth/token
 * GET /api/v1/me
 */

import apiClient from "../client";
import {
  ApiResponse,
  AuthTokens,
  LoginRequest,
  User,
} from "../types/api";

export const authApi = {
  /**
   * Authenticate user and get access token
   */
  async login(credentials: LoginRequest): Promise<ApiResponse<AuthTokens>> {
    return apiClient.post<AuthTokens>("/auth/token", credentials);
  },

  /**
   * Logout and revoke current token
   */
  async logout(): Promise<ApiResponse<null>> {
    return apiClient.delete<null>("/auth/token");
  },

  /**
   * Get current authenticated user
   */
  async me(): Promise<ApiResponse<{ user: User }>> {
    return apiClient.get<{ user: User }>("/me");
  },

  /**
   * Check if user is authenticated (without throwing)
   */
  async checkAuth(): Promise<boolean> {
    try {
      const response = await this.me();
      return !!response.data.user;
    } catch {
      return false;
    }
  },
};

export default authApi;
