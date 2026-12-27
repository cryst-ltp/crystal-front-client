/**
 * Customer Auth Slice
 * Manages customer authentication state.
 * Initial state is hydrated from cookies so the user stays logged in
 * across page refreshes without an extra network round-trip.
 */

import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import {
  getCookie,
  setCookie,
  deleteCookie,
  COOKIE_TOKEN_KEY,
  COOKIE_USER_KEY,
} from "@/lib/utils/cookies";
import type { CustomerUser } from "@/lib/api/types/api";

interface CustomerAuthState {
  token: string | null;
  user: CustomerUser | null;
  isAuthenticated: boolean;
}

function buildInitialState(): CustomerAuthState {
  // On the server (SSR/ISR) we cannot read document.cookie,
  // so we return an unauthenticated state and let the client hydrate.
  if (typeof document === "undefined") {
    return { token: null, user: null, isAuthenticated: false };
  }

  const token = getCookie(COOKIE_TOKEN_KEY);
  const userRaw = getCookie(COOKIE_USER_KEY);

  let user: CustomerUser | null = null;
  if (userRaw) {
    try {
      user = JSON.parse(userRaw);
    } catch {
      /* ignore */
    }
  }

  return { token, user, isAuthenticated: !!token };
}

export interface SetCredentialsPayload {
  token: string;
  user?: CustomerUser | null;
}

const customerAuthSlice = createSlice({
  name: "customerAuth",
  initialState: buildInitialState,
  reducers: {
    /**
     * Called after a successful OTP verify response.
     * Persists token (and optional user) to cookies and updates Redux state.
     */
    setCredentials(state, action: PayloadAction<SetCredentialsPayload>) {
      const { token, user = null } = action.payload;

      state.token = token;
      state.user = user;
      state.isAuthenticated = true;

      setCookie(COOKIE_TOKEN_KEY, token);
      if (user) setCookie(COOKIE_USER_KEY, JSON.stringify(user));
    },

    /**
     * Clears auth state and removes cookies.
     */
    customerLogout(state) {
      state.token = null;
      state.user = null;
      state.isAuthenticated = false;

      deleteCookie(COOKIE_TOKEN_KEY);
      deleteCookie(COOKIE_USER_KEY);
    },
  },
});

export const { setCredentials, customerLogout } = customerAuthSlice.actions;
export default customerAuthSlice.reducer;
