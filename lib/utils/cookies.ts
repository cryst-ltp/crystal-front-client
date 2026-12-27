/**
 * Cookie Utility
 * Client-side cookie helpers for auth token persistence
 */

export const COOKIE_TOKEN_KEY = "cv_token";
export const COOKIE_USER_KEY = "cv_user";

const DEFAULT_MAX_AGE = 60 * 60 * 24 * 7; // 7 days in seconds

export function setCookie(
  name: string,
  value: string,
  maxAge = DEFAULT_MAX_AGE,
): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${maxAge}; path=/; SameSite=Lax`;
}

export function getCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const row = document.cookie.split("; ").find((r) => r.startsWith(`${name}=`));
  return row ? decodeURIComponent(row.split("=")[1]) : null;
}

export function deleteCookie(name: string): void {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; max-age=0; path=/`;
}
