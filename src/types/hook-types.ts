/**
 * Type definitions for standardized list hook return structures
 *
 * These types ensure consistency across all list management hooks
 * and provide better IntelliSense support for developers.
 *
 * @module ListHookTypes
 */

import type { TFunction } from 'i18next';

/**
 * Standard dialog state using useBoolean hook
 */
export interface DialogState {
  value: boolean;
  onTrue: () => void;
  onFalse: () => void;
  onToggle: () => void;
  setValue: (value: boolean) => void;
}

/**
 * Standard list hook state structure
 * All list hooks should group their state using this pattern
 *
 * @template T - The record type (e.g., IContact, IAccount, ITicket)
 *
 * @example
 * ```typescript
 * const state: StandardListState<IContact> = {
 *   selectedRecord: undefined,
 *   dialog: useBoolean(),
 *   customFields: [],
 * };
 * ```
 */
export interface StandardListState<T = any> {
  /**
   * Currently selected record for edit/view operations
   * Use consistent naming across all modules
   */
  selectedRecord?: T;

  /**
   * Dialog visibility state
   * Use consistent naming across all modules
   */
  dialog: DialogState;

  /**
   * Custom fields configuration for the module
   */
  customFields?: any[];

  /**
   * Fetch error from API calls
   */
  fetchError?: any;

  /**
   * Additional module-specific state properties
   */
  [key: string]: any;
}

/**
 * Standard list hook handlers structure
 * All list hooks should group their handlers using this pattern
 *
 * @example
 * ```typescript
 * const handlers: StandardListHandlers = {
 *   handleNew: () => uiState.handleNew(),
 *   handleEdit: (id) => { ... },
 *   handleDelete: async (ids) => { ... },
 *   handleSubmit: async (data) => { ... },
 * };
 * ```
 */
export interface StandardListHandlers {
  /**
   * Handler for creating new records
   */
  handleNew?: () => void;

  /**
   * Handler for editing existing records
   * @param id - Record ID or full record object
   */
  handleEdit?: (id: string | any) => void;

  /**
   * Handler for deleting records
   * @param ids - Array of record IDs to delete
   */
  handleDelete?: (ids: string[]) => Promise<void>;

  /**
   * Handler for form submission
   * @param data - Form data to submit
   */
  handleSubmit?: (data: any) => Promise<void>;

  /**
   * Handler for closing dialogs/forms
   */
  onClose?: () => void;

  /**
   * Additional module-specific handlers
   */
  [key: string]: any;
}

/**
 * Standard list hook return structure
 * All list hooks should follow this pattern for consistency
 *
 * @template T - The record type (e.g., IContact, IAccount, ITicket)
 *
 * @example
 * ```typescript
 * export function useContactList(): StandardListHookReturn<IContact> {
 *   // ... hook implementation
 *
 *   return {
 *     listManager,
 *     tableConfig,
 *     allTableColumns,
 *     state: {
 *       selectedRecord: uiState.selectedRecord,
 *       dialog: uiState.dialog,
 *       customFields,
 *     },
 *     handlers: {
 *       handleNew: uiState.handleNew,
 *       handleEdit: handleEditContact,
 *       handleDelete: crud.handleDeleteRecords,
 *     },
 *     t,
 *   };
 * }
 * ```
 */
export interface StandardListHookReturn<T = any> {
  /**
   * List manager instance from useListManager hook
   * Provides data, loading states, and CRUD operations
   */
  listManager: any; // UseListManagerReturn<T>

  /**
   * Table configuration from useTableConfig hook
   * Provides query params, sorting, pagination, etc.
   */
  tableConfig: any; // ReturnType<typeof useTableConfig>

  /**
   * All table columns including base and custom field columns
   */
  allTableColumns?: any[]; // ColumnDef[]

  /**
   * Alternative column definition (some hooks use TABLE_HEAD)
   */
  TABLE_HEAD?: any[];

  /**
   * Grouped state properties
   * Always use standardized property names (selectedRecord, dialog)
   */
  state: StandardListState<T>;

  /**
   * Grouped handler functions
   */
  handlers: StandardListHandlers;

  /**
   * Translation function from i18next
   */
  t: TFunction;

  /**
   * Additional module-specific properties
   */
  [key: string]: any;
}

/**
 * Assignee field props structure
 * Used by useAssigneeField hook
 */
export interface AssigneeFieldProps {
  /**
   * List of assignee options (users and teams)
   */
  options: any[];

  /**
   * Current search value for filtering
   */
  searchValue: string;

  /**
   * Loading state for fetching assignees
   */
  isFetching: boolean;

  /**
   * Dropdown open state
   */
  open: boolean;

  /**
   * Handler for list scroll events (infinite scroll)
   */
  listScrollHandler: (event: React.UIEvent<HTMLUListElement>) => void;

  /**
   * Handler for search input changes
   */
  searchValueHandler: (value: string) => void;

  /**
   * Handler for opening the dropdown
   */
  openListHandler: () => void;

  /**
   * Handler for closing the dropdown
   */
  closeListHandler: () => void;
}

/**
 * Form hook configuration
 * Used by useHandleForm and module-specific form hooks
 */
export interface FormHookConfig {
  /**
   * Whether the dialog/form is open
   */
  open: boolean;

  /**
   * Handler for closing the dialog/form
   */
  onClose: () => void;

  /**
   * Selected record for editing (undefined for new records)
   */
  selectedUser?: any;

  /**
   * Handler for form submission
   */
  handleSubmitData: (data: any, ...args: any[]) => void;

  /**
   * Custom fields configuration
   */
  customFields: any[];
}

/**
 * Standard form hook return structure
 */
export interface StandardFormHookReturn {
  /**
   * Unique key for form remounting when custom fields change
   */
  formKey: string;

  /**
   * React Hook Form methods
   */
  methods: any; // UseFormReturn

  /**
   * Form submission handler
   */
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;

  /**
   * Assignee field props (if applicable)
   */
  assigneeProps?: AssigneeFieldProps;

  /**
   * Translation function
   */
  t?: TFunction;

  /**
   * Additional module-specific properties
   */
  [key: string]: any;
}
