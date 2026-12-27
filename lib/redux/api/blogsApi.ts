import { baseApi } from "./baseApi";

interface GetBlogsQueryArgs {
  page?: number;
  perPage?: number;
}

export const blogsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Get blogs with pagination
    getBlogs: builder.query<unknown, GetBlogsQueryArgs | void>({
      query: ({ page = 1, perPage = 12 }: GetBlogsQueryArgs = {}) => ({
        url: "posts",
        params: {
          page,
          per_page: perPage,
        },
      }),
    }),

    // Get single blog
    getBlogBySlug: builder.query({
      query: ({ slug, locale }) => ({
        url: `posts/${slug}`,
        params: {
          locale,
        },
      }),
    }),
  }),
});

export const {
  useGetBlogsQuery,
  useGetBlogBySlugQuery,
} = blogsApi;