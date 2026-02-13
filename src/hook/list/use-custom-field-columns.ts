import type { TableHeadCellProps } from 'src/components/table';

import { useMemo } from 'react';

import { modifiedTypes } from 'src/utils/constants';

/**
 * Configuration for custom field columns
 */
export interface UseCustomFieldColumnsConfig {
  /**
   * Custom fields from the API
   */
  customFields?: any[];

  /**
   * Base fields to combine with custom fields
   */
  baseFields?: string[];
}

/**
 * Return type for custom field columns hook
 */
export interface UseCustomFieldColumnsReturn {
  /**
   * Array of custom field column definitions
   */
  customFieldColumns: TableHeadCellProps[];

  /**
   * Array of custom field IDs
   */
  customFieldKeys: string[];

  /**
   * Combined array of base fields + custom field keys
   */
  allFields: string[];
}

/**
 * Reusable hook for transforming custom fields into table columns
 *
 * This hook centralizes the logic for converting custom field definitions
 * from the API into table column configurations.
 *
 * @example
 * const { customFieldColumns, customFieldKeys, allFields } = useCustomFieldColumns({
 *   customFields: customFieldsFromAPI,
 *   baseFields: ['name', 'email', 'phone'],
 * });
 */
export function useCustomFieldColumns(
  config: UseCustomFieldColumnsConfig = {}
): UseCustomFieldColumnsReturn {
  const { customFields = [], baseFields = [] } = config;

  const customFieldColumns = useMemo<TableHeadCellProps[]>(() => {
    if (!customFields || customFields.length === 0) return [];

    return customFields.map((field) => ({
      id: field.id || '',
      type: modifiedTypes[field.type as keyof typeof modifiedTypes] || modifiedTypes.text,
      label: field.label || '',
      options: field.options?.map((opt: string) => ({ label: opt, value: opt })) || [],
      width: 200,
      filterable: true,
    }));
  }, [customFields]);

  const customFieldKeys = useMemo<string[]>(
    () => customFieldColumns.map((field) => field.id),
    [customFieldColumns]
  );

  const allFields = useMemo<string[]>(
    () => [...baseFields, ...customFieldKeys],
    [baseFields, customFieldKeys]
  );

  return {
    customFieldColumns,
    customFieldKeys,
    allFields,
  };
}
