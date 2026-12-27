import { baseApi } from "./baseApi";

interface GetMediaQueryArgs {
  page?: number;
  perPage?: number;
}

export const mediaApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get media list
    getMedia: builder.query<unknown, GetMediaQueryArgs | void>({
      query: ({ page = 1, perPage = 30 }: GetMediaQueryArgs = {}) => ({
        url: "media",
        params: {
          page,
          per_page: perPage,
        },
      }),
    }),

    // Get single media by ID
    getMediaById: builder.query<unknown, number | string>({
      query: (id) => ({
        url: `media/${id}`,
      }),
    }),
  }),
});

export const {
  useGetMediaQuery,
  useGetMediaByIdQuery,
} = mediaApi;