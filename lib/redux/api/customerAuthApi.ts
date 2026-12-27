/**
 * Customer Auth API (RTK Query)
 * POST /customer/otp/login   — request OTP
 * POST /customer/otp/verify  — verify OTP → returns token
 */

import { baseApi } from "./baseApi";
import type {
  CustomerOtpLoginRequest,
  CustomerOtpVerifyRequest,
  CustomerAuthResponse,
} from "@/lib/api/types/api";

export const customerAuthApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    /**
     * Step 1 — Send OTP to email
     */
    sendCustomerOtp: builder.mutation<
      { message: string },
      CustomerOtpLoginRequest
    >({
      query: (body) => ({
        url: "customer/otp/login",
        method: "POST",
        body,
      }),
    }),

    /**
     * Step 2 — Verify OTP, receive bearer token
     */
    verifyCustomerOtp: builder.mutation<
      CustomerAuthResponse,
      CustomerOtpVerifyRequest
    >({
      query: (body) => ({
        url: "customer/otp/verify",
        method: "POST",
        body,
      }),
    }),
  }),
  overrideExisting: false,
});

export const { useSendCustomerOtpMutation, useVerifyCustomerOtpMutation } =
  customerAuthApi;
