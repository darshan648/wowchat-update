/**
 * List Management Hooks
 *
 * Reusable hooks for standardizing list view operations across the application.
 */

export * from './list-utils';
export { useListData } from './use-list-data';
export { useListCrud } from './use-list-crud';
export { useListManager } from './use-list-manager';
export { useListImportExport } from './use-list-import-export';
export { useListUiState } from './use-list-ui-state';
export { useCustomFieldColumns } from './use-custom-field-columns';

export { useListErrorHandler } from './use-list-error-handler';

export type { UseListDataConfig, UseListDataReturn } from './use-list-data';
export type { UseListCrudConfig, UseListCrudReturn } from './use-list-crud';
export type { UseListManagerConfig, UseListManagerReturn } from './use-list-manager';
export type {
  UseListImportExportConfig,
  UseListImportExportReturn,
} from './use-list-import-export';
export type {
  UseListErrorHandlerConfig,
  UseListErrorHandlerReturn,
} from './use-list-error-handler';
export type { UseListUiStateConfig, UseListUiStateReturn } from './use-list-ui-state';
export type {
  UseCustomFieldColumnsConfig,
  UseCustomFieldColumnsReturn,
} from './use-custom-field-columns';
