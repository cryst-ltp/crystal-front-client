/**
 * API Hook
 * Provides typed API methods with loading and error states
 */

"use client";

import { useState, useCallback } from "react";
import { ApiError } from "@/lib/api/types/api";

interface UseApiState<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
  isSuccess: boolean;
}

interface UseApiReturn<T> extends UseApiState<T> {
  execute: (promise: Promise<T>) => Promise<T | null>;
  reset: () => void;
}

export function useApi<T = unknown>(
  initialData?: T
): UseApiReturn<T> {
  const [state, setState] = useState<UseApiState<T>>({
    data: initialData ?? null,
    error: null,
    isLoading: false,
    isSuccess: false,
  });

  const execute = useCallback(
    async (promise: Promise<T>): Promise<T | null> => {
      setState((prev) => ({ ...prev, isLoading: true, error: null }));

      try {
        const data = await promise;
        setState({
          data,
          error: null,
          isLoading: false,
          isSuccess: true,
        });
        return data;
      } catch (error) {
        const apiError = error as ApiError;
        setState({
          data: null,
          error: new Error(apiError.message || "An error occurred"),
          isLoading: false,
          isSuccess: false,
        });
        return null;
      }
    },
    []
  );

  const reset = useCallback(() => {
    setState({
      data: initialData ?? null,
      error: null,
      isLoading: false,
      isSuccess: false,
    });
  }, [initialData]);

  return {
    ...state,
    execute,
    reset,
  };
}

export default useApi;
