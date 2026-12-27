/**
 * Authentication Hook
 * Provides authentication methods and state
 */

"use client";

import { useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import useAuthStore from "@/stores/auth-store";
import { authApi } from "@/lib/api/endpoints/auth";
import { LoginRequest, User } from "@/lib/api/types/api";
import apiClient from "@/lib/api/client";

export function useAuth() {
  const router = useRouter();
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    setUser,
    setToken,
    setLoading,
    logout,
  } = useAuthStore();

  /**
   * Login user with credentials
   */
  const login = useCallback(
    async (credentials: LoginRequest): Promise<{ success: boolean; error?: string }> => {
      try {
        setLoading(true);
        const response = await authApi.login(credentials);
        
        const { access_token, user } = response.data;
        
        // Store token in apiClient and store
        apiClient.setToken(access_token);
        setToken(access_token);
        setUser(user);

        setLoading(false);
        return { success: true };
      } catch (error) {
        setLoading(false);
        const errorMessage =
          error instanceof Error ? error.message : "Login failed";
        return { success: false, error: errorMessage };
      }
    },
    [setLoading, setToken, setUser]
  );

  /**
   * Logout user and clear auth state
   */
  const doLogout = useCallback(async () => {
    try {
      // Try to revoke token on server
      await authApi.logout();
    } catch {
      // Ignore errors during logout
    } finally {
      // Clear local state
      apiClient.clearAuthStorage();
      logout();
      router.push("/login");
    }
  }, [logout, router]);

  /**
   * Refresh current user data
   */
  const refreshUser = useCallback(async (): Promise<User | null> => {
    try {
      const response = await authApi.me();
      const user = response.data.user;
      setUser(user);
      return user;
    } catch {
      setUser(null);
      return null;
    }
  }, [setUser]);

  /**
   * Check if user has required role
   */
  const hasRole = useCallback(
    (roles: string | string[]): boolean => {
      if (!user?.roles) return false;
      const requiredRoles = Array.isArray(roles) ? roles : [roles];
      return requiredRoles.some((role) => user.roles.includes(role));
    },
    [user]
  );

  /**
   * Check if user has required permission
   */
  const hasPermission = useCallback(
    (permissions: string | string[]): boolean => {
      if (!user?.roles) return false;
      
      // Super admin has all permissions
      if (user.roles.includes("super-admin")) return true;
      
      const requiredPermissions = Array.isArray(permissions)
        ? permissions
        : [permissions];
      
      // Check if any required permission is in user's roles
      return requiredPermissions.some((perm) => user.roles.includes(perm));
    },
    [user]
  );

  /**
   * Initialize auth state on mount
   */
  useEffect(() => {
    const initAuth = async () => {
      const storedToken = apiClient.getTokenFromStorage();
      
      if (storedToken && !isAuthenticated) {
        try {
          const response = await authApi.me();
          setToken(storedToken);
          setUser(response.data.user);
        } catch {
          // Token invalid, clear auth
          apiClient.clearAuthStorage();
          setUser(null);
          setToken(null);
        }
      }
      
      setLoading(false);
    };

    initAuth();
  }, [isAuthenticated, setToken, setUser, setLoading]);

  // Listen for auth events
  useEffect(() => {
    const handleUnauthorized = () => {
      doLogout();
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    window.addEventListener("auth:forbidden", handleUnauthorized);

    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
      window.removeEventListener("auth:forbidden", handleUnauthorized);
    };
  }, [doLogout]);

  return {
    // State
    user,
    token,
    isAuthenticated,
    isLoading,

    // Actions
    login,
    logout: doLogout,
    refreshUser,
    hasRole,
    hasPermission,
  };
}

export default useAuth;
