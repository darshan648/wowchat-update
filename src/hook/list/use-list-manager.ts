import type { useTableConfig } from 'src/components/table';

import { useState, useCallback } from 'react';

import { useListData } from './use-list-data';
import { useListCrud } from './use-list-crud';
import { useListImportExport } from './use-list-import-export';

/**
 * Configuration for list manager hook
 */
export interface UseListManagerConfig<T> {
  moduleName: string;
  fetchFn: (params: any) => Promise<{ list: T[]; total: number }>;
  createFn?: (data: Partial<T>) => Promise<any>;
  updateFn?: (id: string, data: Partial<T>) => Promise<any>;
  deleteFn?: (ids: string[]) => Promise<any>;
  importFn?: (params: { filename: string; createdById?: string }) => Promise<any>;
  exportFn?: (params: { filters: any; globalSearch: string }) => Promise<any>;
  transformFn?: (item: T) => Promise<T> | T;
  tableConfig: ReturnType<typeof useTableConfig>;
  customErrorMap?: Record<string, string>;
  createdById?: string;
}

/**
 * Return type for list manager hook
 */
export interface UseListManagerReturn<T> {
  // Data
  data: T[];
  isLoading: boolean;
  totalCount: number;
  error: Error | null;

  // CRUD
  handleCreate: (data: Partial<T>) => Promise<void>;
  handleUpdate: (id: string, data: Partial<T>) => Promise<void>;
  handleDelete: (ids: string[]) => Promise<void>;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;

  // Import/Export
  handleImport: (file: File) => Promise<void>;
  handleExport: () => Promise<void>;
  isImporting: boolean;
  isExporting: boolean;

  // Utilities
  refetch: () => void;
  setSelectedItem: (item: T | undefined) => void;
  selectedItem: T | undefined;
  setData: React.Dispatch<React.SetStateAction<T[]>>;
}

/**
 * Main orchestrator hook that combines all list functionality
 *
 * This hook provides a unified interface for managing list views, combining:
 * - Data fetching and transformation
 * - CRUD operations
 * - Import/export functionality
 * - State management
 *
 * @example
 * const listManager = useListManager<IAccount>({
 *   moduleName: 'ACCOUNT',
 *   fetchFn: filterAccount,
 *   createFn: createAccount,
 *   updateFn: updateAccount,
 *   deleteFn: deleteAccounts,
 *   importFn: importAccount,
 *   exportFn: exportAccount,
 *   transformFn: transformAccountData,
 *   tableConfig,
 * });
 */
export function useListManager<T = any>(config: UseListManagerConfig<T>): UseListManagerReturn<T> {
  const {
    moduleName,
    fetchFn,
    createFn,
    updateFn,
    deleteFn,
    importFn,
    exportFn,
    transformFn,
    tableConfig,
    customErrorMap,
    createdById,
  } = config;

  const [selectedItem, setSelectedItem] = useState<T | undefined>(undefined);

  // Data fetching
  const { data, isLoading, error, totalCount, refetch, setData } = useListData<T>({
    fetchFn,
    transformFn,
    queryParams: tableConfig.queryParams,
    onSuccess: (response) => {
      tableConfig.setTotalCount(response.total);
      tableConfig.setLoader(false);
    },
    onError: () => {
      tableConfig.setLoader(false);
    },
  });

  // CRUD operations
  const { create, update, remove, isCreating, isUpdating, isDeleting } = useListCrud<T>({
    createFn,
    updateFn,
    deleteFn,
    moduleName,
    customErrorMap,
    onSuccess: () => {
      tableConfig.setLoader(true);
      refetch();
    },
  });

  // Import/Export
  const {
    handleImport,
    handleExport: baseHandleExport,
    isImporting,
    isExporting,
  } = useListImportExport({
    importFn,
    exportFn,
    moduleName,
    createdById,
    onImportSuccess: () => {
      tableConfig.setLoader(true);
      refetch();
    },
  });

  // Wrapper for export to include current filters
  const handleExport = useCallback(async () => {
    await baseHandleExport(tableConfig.queryParams.filters, tableConfig.queryParams.globalSearch);
  }, [baseHandleExport, tableConfig.queryParams]);

  return {
    // Data
    data,
    isLoading,
    totalCount,
    error,

    // CRUD
    handleCreate: create,
    handleUpdate: update,
    handleDelete: remove,
    isCreating,
    isUpdating,
    isDeleting,

    // Import/Export
    handleImport,
    handleExport,
    isImporting,
    isExporting,

    // Utilities
    refetch,
    setSelectedItem,
    selectedItem,
    setData,
  };
}
