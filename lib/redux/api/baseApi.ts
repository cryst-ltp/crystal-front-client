/**
 * Base RTK Query API
 * All other API slices inject their endpoints into this one.
 * The baseQuery reads the auth token from Redux state (customerAuthSlice)
 * which is itself hydrated from cookies on startup.
 */

import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import type { RootState } from "@/lib/redux/store";

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: fetchBaseQuery({
    baseUrl: process.env.NEXT_PUBLIC_API_URL,
    prepareHeaders: (headers, { getState }) => {
      const reduxToken = (getState() as RootState).customerAuth.token;
      const localToken =
        typeof window !== "undefined"
          ? localStorage.getItem("auth_token")
          : null;
      const token = reduxToken || localToken;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ["CustomerProfile", "CustomerOrders"],
  endpoints: () => ({}),
});
