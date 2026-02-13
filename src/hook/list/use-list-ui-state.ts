import { useState, useCallback } from 'react';
import { useBoolean } from 'minimal-shared/hooks';

/**
 * Configuration for UI state management
 */
export interface UseListUiStateConfig<T> {
  /**
   * Default values for new records
   */
  defaultNewRecord?: Partial<T> | (() => Partial<T>);
}

/**
 * Return type for UI state hook
 */
export interface UseListUiStateReturn<T> {
  // State
  selectedRecord: T | undefined;
  setSelectedRecord: (record: T | undefined) => void;
  dialog: {
    value: boolean;
    onTrue: () => void;
    onFalse: () => void;
    onToggle: () => void;
    setValue: (value: boolean) => void;
  };

  // Handlers
  handleEdit: (record: T) => void;
  handleEditById: (id: string, data: T[]) => void;
  handleNew: () => void;
  handleClose: () => void;
}

/**
 * Reusable hook for managing UI state in list views
 *
 * This hook centralizes common UI state management patterns:
 * - Dialog/menu visibility state
 * - Selected record state
 * - Edit/New/Close handlers
 *
 * @example
 * const uiState = useListUiState<IAccount>({
 *   defaultNewRecord: {
 *     status: 'active',
 *     assignedId: currentUserId,
 *   }
 * });
 *
 * // Open dialog for editing
 * uiState.handleEdit(account);
 *
 * // Open dialog for new record
 * uiState.handleNew();
 *
 * // Close dialog
 * uiState.handleClose();
 */
export function useListUiState<T extends { id?: string }>(
  config: UseListUiStateConfig<T> = {}
): UseListUiStateReturn<T> {
  const { defaultNewRecord } = config;

  // State
  const [selectedRecord, setSelectedRecord] = useState<T | undefined>(undefined);
  const dialog = useBoolean();

  // Handlers
  const handleEdit = useCallback(
    (record: T) => {
      setSelectedRecord(record);
      dialog.onTrue();
    },
    [dialog]
  );

  const handleEditById = useCallback(
    (id: string, data: T[]) => {
      if (!id) return;
      const record = data.find((item) => item.id === id);
      if (record) {
        setSelectedRecord(record);
        dialog.onTrue();
      }
    },
    [dialog]
  );

  const handleNew = useCallback(() => {
    const newRecord =
      typeof defaultNewRecord === 'function' ? defaultNewRecord() : defaultNewRecord;
    setSelectedRecord(newRecord as T | undefined);
    dialog.onTrue();
  }, [defaultNewRecord, dialog]);

  const handleClose = useCallback(() => {
    dialog.onFalse();
    setSelectedRecord(undefined);
  }, [dialog]);

  return {
    // State
    selectedRecord,
    setSelectedRecord,
    dialog,

    // Handlers
    handleEdit,
    handleEditById,
    handleNew,
    handleClose,
  };
}
