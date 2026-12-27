"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

/**
 * false on the server and during hydration, true afterwards.
 *
 * Use it to gate UI that depends on browser-only state (cookies, localStorage)
 * so the first client render matches the server HTML. Example: the customer
 * auth slice reads its cookie when the store is created in the browser, but
 * the server always renders "logged out".
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
}
