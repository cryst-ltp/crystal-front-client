import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./api/baseApi";
import customerAuthReducer from "./slices/customerAuthSlice";
import pageContextReducer from "./slices/pageContextSlice";

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    customerAuth: customerAuthReducer,
    pageContext: pageContextReducer,
  },
  devTools: process.env.NODE_ENV !== "production",
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
