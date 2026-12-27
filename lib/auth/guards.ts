/**
 * Authentication Guards
 * Higher-order components and utilities for route protection
 */

import { User } from "@/lib/api/types/api";

/**
 * Check if user has required role
 */
export function hasRole(user: User | null, role: string | string[]): boolean {
  if (!user?.roles) return false;
  const requiredRoles = Array.isArray(role) ? role : [role];
  return requiredRoles.some((r) => user.roles.includes(r));
}

/**
 * Check if user has required permission
 */
export function hasPermission(
  user: User | null,
  permission: string | string[]
): boolean {
  if (!user?.roles) return false;

  // Super admin has all permissions
  if (user.roles.includes("super-admin")) return true;

  const requiredPermissions = Array.isArray(permission)
    ? permission
    : [permission];

  return requiredPermissions.some((perm) => user.roles.includes(perm));
}

/**
 * Check if user can manage posts
 */
export function canManagePosts(user: User | null): boolean {
  return hasPermission(user, ["posts.manage", "admin", "super-admin"]);
}

/**
 * Check if user can manage pages
 */
export function canManagePages(user: User | null): boolean {
  return hasPermission(user, ["pages.manage", "admin", "super-admin"]);
}

/**
 * Check if user is admin or super admin
 */
export function isAdmin(user: User | null): boolean {
  return hasRole(user, ["admin", "super-admin"]);
}

/**
 * Check if user is super admin
 */
export function isSuperAdmin(user: User | null): boolean {
  return hasRole(user, "super-admin");
}

/**
 * Get permission error message
 */
export function getPermissionError(
  requiredPermission: string
): string {
  return `You do not have permission to ${requiredPermission}`;
}
