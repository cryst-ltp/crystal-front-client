/**
 * Customer Profile API (RTK Query)
 * GET  /customer/profile — fetch authenticated customer's profile + stats
 * POST /customer/profile — update name, phone, address, photo
 * DELETE /customer/profile — delete the authenticated customer's account
 */

import { baseApi } from "./baseApi";
import type {
  CustomerProfileData,
  UpdateCustomerProfileRequest,
} from "@/lib/api/types/api";

export const customerProfileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCustomerProfile: builder.query<CustomerProfileData, void>({
      query: () => "customer/profile",
      providesTags: ["CustomerProfile"],
      transformResponse: (raw: { data: CustomerProfileData } | CustomerProfileData) => {
        if ("data" in raw && raw.data && "user" in raw.data) return raw.data;
        return raw as CustomerProfileData;
      },
    }),

    updateCustomerProfile: builder.mutation<
      { message?: string; data?: CustomerProfileData },
      UpdateCustomerProfileRequest
    >({
      query: (body) => ({
        url: "customer/profile",
        method: "POST",
        headers: {
          Accept: "application/json",
        },
        body,
      }),
      invalidatesTags: ["CustomerProfile"],
    }),

    uploadProfilePhoto: builder.mutation<
      { message?: string; data?: { user?: { photo?: string | null } } },
      File
    >({
      query: (file) => {
        const formData = new FormData();
        formData.append("photo", file);
        return {
          url: "customer/profile",
          method: "POST",
          headers: {
            Accept: "application/json",
          },
          body: formData,
        };
      },
      invalidatesTags: ["CustomerProfile"],
    }),

    deleteCustomerAccount: builder.mutation<void, void>({
      query: () => ({
        url: "customer/profile",
        method: "DELETE",
        headers: {
          Accept: "application/json",
        },
      }),
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetCustomerProfileQuery,
  useUpdateCustomerProfileMutation,
  useUploadProfilePhotoMutation,
  useDeleteCustomerAccountMutation,
} = customerProfileApi;
