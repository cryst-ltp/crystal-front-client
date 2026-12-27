/**
 * API Endpoints Index
 * Central export for all API endpoints
 */

export { authApi } from "./auth";
export { postsApi } from "./posts";
export { pagesApi } from "./pages";
export { sitesApi } from "./sites";
export { checkoutApi } from "./checkout";
export { ordersApi } from "./orders";
export { layoutApi } from "./layout";

// Re-export types
export type {
  ApiResponse,
  ApiError,
  User,
  AuthTokens,
  LoginRequest,
  Post,
  CreatePostRequest,
  UpdatePostRequest,
  Page,
  CreatePageRequest,
  UpdatePageRequest,
  Site,
  SiteProduct,
  Order,
  LayoutResponse,
  LayoutData,
  LayoutSetting,
  UpdateLayoutRequest,
  PuckData,
  PuckContentItem,
  NavItem,
  NavMenu,
} from "../types/api";
