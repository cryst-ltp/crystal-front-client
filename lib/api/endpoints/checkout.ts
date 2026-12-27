/**
 * Checkout API Endpoints
 * POST /api/v1/checkout/valet
 * POST /api/v1/checkout/calculate
 * POST /api/v1/checkout/voucher
 */

import apiClient from "../client";
import {
  ApiResponse,
  CheckoutPreview,
  CheckoutCalculation,
} from "../types/api";

export interface ValetCheckoutRequest {
  entry_date: string;
  entry_time: string;
  site_product: number;
}

export interface CalculateRequest {
  site_product: number;
  entry_date: string;
  entry_time: string;
  coupon_code?: string;
}

export interface VoucherCheckoutRequest {
  site_product: number;
  voucher_message: string;
}

export const checkoutApi = {
  /**
   * Get valet checkout preview
   */
  async getValetPreview(
    data: ValetCheckoutRequest
  ): Promise<ApiResponse<{ product: CheckoutPreview }>> {
    return apiClient.post<{ product: CheckoutPreview }>("/checkout/valet", data);
  },

  /**
   * Calculate order totals with discount
   */
  async calculate(
    data: CalculateRequest
  ): Promise<ApiResponse<{ calculation: CheckoutCalculation }>> {
    return apiClient.post<{ calculation: CheckoutCalculation }>("/checkout/calculate", data);
  },

  /**
   * Get voucher checkout preview
   */
  async getVoucherPreview(
    data: VoucherCheckoutRequest
  ): Promise<ApiResponse<{ product: CheckoutPreview }>> {
    return apiClient.post<{ product: CheckoutPreview }>("/checkout/voucher", data);
  },
};

export default checkoutApi;
