import type { IQueryParamsState } from 'src/pages/contacts/contacts.types';

import { useRef, useState, useEffect, useCallback } from 'react';

/**
 * Configuration for list data hook
 */
export interface UseListDataConfig<T> {
  fetchFn: (params: any) => Promise<{ list: T[]; total: number }>;
  transformFn?: (item: T) => Promise<T> | T;
  queryParams: IQueryParamsState;
  enabled?: boolean;
  onSuccess?: (data: { list: T[]; total: number }) => void;
  onError?: (error: any) => void;
}

/**
 * Return type for list data hook
 */
export interface UseListDataReturn<T> {
  data: T[];
  isLoading: boolean;
  error: Error | null;
  totalCount: number;
  refetch: () => void;
  setData: React.Dispatch<React.SetStateAction<T[]>>;
}

/**
 * Centralized data fetching and transformation logic for lists
 *
 * @example
 * const { data, isLoading, refetch } = useListData({
 *   fetchFn: filterAccount,
 *   transformFn: transformAccountData,
 *   queryParams: tableConfig.queryParams,
 * });
 */
export function useListData<T = any>(config: UseListDataConfig<T>): UseListDataReturn<T> {
  const { fetchFn, transformFn, queryParams, enabled = true, onSuccess, onError } = config;

  const [data, setData] = useState<T[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  // Use refs to store callbacks to avoid recreating fetchData on every callback change
  const onSuccessRef = useRef(onSuccess);
  const onErrorRef = useRef(onError);

  // Update refs when callbacks change
  useEffect(() => {
    onSuccessRef.current = onSuccess;
  }, [onSuccess]);

  useEffect(() => {
    onErrorRef.current = onError;
  }, [onError]);

  const fetchData = useCallback(async () => {
    if (!enabled) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetchFn(queryParams);
      const { list, total } = response;

      // Transform data if transform function provided
      let transformedList = list;
      if (transformFn) {
        transformedList = await Promise.all(
          list.map((item) => {
            const result = transformFn(item);
            return result instanceof Promise ? result : Promise.resolve(result);
          })
        );
      }

      setData(transformedList);
      setTotalCount(total);
      setIsLoading(false);

      if (onSuccessRef.current) {
        onSuccessRef.current({ list: transformedList, total });
      }
    } catch (err: any) {
      const errorObj =
        err instanceof Error ? err : new Error(err?.message || 'Failed to fetch data');
      setError(errorObj);
      setIsLoading(false);

      if (onErrorRef.current) {
        onErrorRef.current(err);
      }
    }
  }, [fetchFn, transformFn, queryParams, enabled]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    isLoading,
    error,
    totalCount,
    refetch,
    setData,
  };
}
