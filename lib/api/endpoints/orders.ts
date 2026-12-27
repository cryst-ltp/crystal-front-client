/**
 * Orders API Endpoints
 * POST /api/v1/orders/valet
 * POST /api/v1/orders/voucher
 * GET /api/v1/orders/{id}/status
 */

import apiClient from "../client";
import {
  ApiResponse,
  Order,
  OrderResponse,
} from "../types/api";

export interface CreateValetOrderRequest {
  name: string;
  email: string;
  phone: string;
  entry_date: string;
  entry_time: string;
  site_product: number;
  payment_method: string;
  order_comments?: string;
  coupon_code?: string;
  submit_from?: string;
}

export interface CreateVoucherOrderRequest {
  name: string;
  email: string;
  phone: string;
  recipient_email: string;
  recipient_name: string;
  site_product: number;
  payment_method: string;
  voucher_message: string;
  order_comments?: string;
  coupon_code?: string;
}

export const ordersApi = {
  /**
   * Create valet order
   */
  async createValetOrder(
    data: CreateValetOrderRequest
  ): Promise<ApiResponse<OrderResponse>> {
    return apiClient.post<OrderResponse>("/orders/valet", data);
  },

  /**
   * Create voucher order
   */
  async createVoucherOrder(
    data: CreateVoucherOrderRequest
  ): Promise<ApiResponse<OrderResponse>> {
    return apiClient.post<OrderResponse>("/orders/voucher", data);
  },

  /**
   * Get order status
   */
  async getOrderStatus(id: number): Promise<ApiResponse<{ order: Order }>> {
    return apiClient.get<{ order: Order }>(`/orders/${id}/status`);
  },
};

export default ordersApi;
