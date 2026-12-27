import { baseApi } from "./baseApi";

export interface VehicleType {
  id: number;
  name: string;
}

export interface TypesResponse {
  message: string;
  data: VehicleType[];
}

export const typesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTypes: builder.query<TypesResponse, void>({
      query: () => "types",
    }),
  }),
});

export const { useGetTypesQuery } = typesApi;