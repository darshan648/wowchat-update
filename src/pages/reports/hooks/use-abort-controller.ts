/**
 * Hook for managing AbortController for API requests
 * Automatically cancels pending requests when component unmounts or dependencies change
 * Prevents memory leaks and unnecessary API calls
 */

import { useRef, useEffect, useCallback } from 'react';

// ============================================================================
// Types
// ============================================================================

export interface UseAbortControllerReturn {
  /**
   * Current AbortSignal to pass to fetch/API calls
   */
  signal: AbortSignal;

  /**
   * Manually abort the current request
   */
  abort: () => void;

  /**
   * Check if the request was aborted
   */
  isAborted: () => boolean;

  /**
   * Reset the controller (creates a new one)
   */
  reset: () => void;
}

// ============================================================================
// Hook
// ============================================================================

/**
 * Hook that provides an AbortController for cancelling API requests
 * Automatically cleans up on unmount
 *
 * @param autoReset - If true, creates a new controller after each abort (default: false)
 * @returns Object with signal, abort function, and utility methods
 *
 * @example
 * function MyComponent() {
 *   const { signal, abort } = useAbortController();
 *
 *   useEffect(() => {
 *     fetchData({ signal });
 *   }, [signal]);
 *
 *   return <Button onClick={abort}>Cancel</Button>;
 * }
 *
 * @example
 * // With auto-reset for multiple requests
 * function MyComponent() {
 *   const { signal, reset } = useAbortController(true);
 *
 *   const fetchData = async () => {
 *     try {
 *       const data = await api.fetch({ signal });
 *       // Process data
 *     } catch (error) {
 *       if (error.name === 'AbortError') {
 *         console.log('Request cancelled');
 *       }
 *     } finally {
 *       reset(); // Ready for next request
 *     }
 *   };
 * }
 */
export function useAbortController(autoReset: boolean = false): UseAbortControllerReturn {
  const controllerRef = useRef<AbortController>(new AbortController());

  const abort = useCallback(() => {
    controllerRef.current.abort();
    if (autoReset) {
      controllerRef.current = new AbortController();
    }
  }, [autoReset]);

  const isAborted = useCallback(() => controllerRef.current.signal.aborted, []);

  const reset = useCallback(() => {
    if (!controllerRef.current.signal.aborted) {
      controllerRef.current.abort();
    }
    controllerRef.current = new AbortController();
  }, []);

  // Cleanup on unmount
  useEffect(
    () => () => {
      controllerRef.current.abort();
    },
    []
  );

  return {
    signal: controllerRef.current.signal,
    abort,
    isAborted,
    reset,
  };
}

// ============================================================================
// Variant: Hook for auto-cancelling on dependency change
// ============================================================================

/**
 * Hook that automatically cancels previous request when dependencies change
 * Useful for search/filter scenarios where you want to cancel outdated requests
 *
 * @param dependencies - Array of dependencies to watch
 * @returns Object with signal and abort function
 *
 * @example
 * function SearchComponent({ searchTerm }) {
 *   const { signal } = useAutoCancelRequest([searchTerm]);
 *
 *   useEffect(() => {
 *     // This will auto-cancel if searchTerm changes
 *     fetchResults(searchTerm, { signal });
 *   }, [searchTerm, signal]);
 * }
 */
export function useAutoCancelRequest(dependencies: React.DependencyList): UseAbortControllerReturn {
  const controllerRef = useRef<AbortController>(new AbortController());

  const abort = useCallback(() => {
    controllerRef.current.abort();
  }, []);

  const isAborted = useCallback(() => controllerRef.current.signal.aborted, []);

  const reset = useCallback(() => {
    if (!controllerRef.current.signal.aborted) {
      controllerRef.current.abort();
    }
    controllerRef.current = new AbortController();
  }, []);

  // Auto-cancel and reset when dependencies change
  useEffect(() => {
    const currentController = controllerRef.current;

    return () => {
      currentController.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  // Reset controller after abort
  useEffect(() => {
    if (controllerRef.current.signal.aborted) {
      controllerRef.current = new AbortController();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, dependencies);

  return {
    signal: controllerRef.current.signal,
    abort,
    isAborted,
    reset,
  };
}

// ============================================================================
// Utility: Check if error is AbortError
// ============================================================================

/**
 * Type guard to check if an error is an AbortError
 * Useful for error handling in catch blocks
 *
 * @example
 * try {
 *   await fetchData({ signal });
 * } catch (error) {
 *   if (isAbortError(error)) {
 *     console.log('Request was cancelled');
 *     return; // Don't show error to user
 *   }
 *   // Handle other errors
 * }
 */
export function isAbortError(error: unknown): boolean {
  return error instanceof Error && (error.name === 'AbortError' || error.message.includes('abort'));
}

/**
 * Wrapper for async functions that handles abort errors gracefully
 * Returns null if request was aborted, otherwise returns the result
 *
 * @example
 * const data = await withAbortHandling(
 *   () => fetchData({ signal }),
 *   'Fetching data'
 * );
 * if (data === null) {
 *   // Request was cancelled
 *   return;
 * }
 * // Process data
 */
export async function withAbortHandling<T>(
  fn: () => Promise<T>,
  context?: string
): Promise<T | null> {
  try {
    return await fn();
  } catch (error) {
    if (isAbortError(error)) {
      if (context) {
        console.log(`${context}: Request cancelled`);
      }
      return null;
    }
    throw error;
  }
}
