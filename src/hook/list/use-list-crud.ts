import { useState, useCallback } from 'react';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

import { useListErrorHandler } from './use-list-error-handler';

/**
 * Configuration for list CRUD hook
 */
export interface UseListCrudConfig<T> {
  createFn?: (data: Partial<T>) => Promise<any>;
  updateFn?: (id: string, data: Partial<T>) => Promise<any>;
  deleteFn?: (ids: string[]) => Promise<any>;
  moduleName: string;
  onSuccess?: (operation: 'create' | 'update' | 'delete') => void;
  customErrorMap?: Record<string, string>;
}

/**
 * Return type for list CRUD hook
 */
export interface UseListCrudReturn<T> {
  create: (data: Partial<T>) => Promise<void>;
  update: (id: string, data: Partial<T>) => Promise<void>;
  remove: (ids: string[]) => Promise<void>;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;

  // Enhanced handlers
  handleSubmitData: (
    data: Partial<T> & { id?: string },
    originalData?: T[],
    options?: {
      onClose?: () => void;
      getUpdatedFields?: (original: Partial<T> | undefined, updated: Partial<T>) => Partial<T>;
      additionalPayload?: any;
    }
  ) => Promise<void>;
  handleDeleteRecords: (ids: string[]) => Promise<void>;
}

/**
 * Standardized CRUD operations with error handling for lists
 *
 * @example
 * const crud = useListCrud({
 *   createFn: createAccount,
 *   updateFn: updateAccount,
 *   deleteFn: deleteAccounts,
 *   moduleName: 'ACCOUNT',
 *   onSuccess: () => refetch(),
 * });
 */
export function useListCrud<T = any>(config: UseListCrudConfig<T>): UseListCrudReturn<T> {
  const { createFn, updateFn, deleteFn, moduleName, onSuccess, customErrorMap } = config;
  const { t } = useTranslate('translation');
  const { handleError } = useListErrorHandler({ moduleName, customErrorMap });

  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const create = useCallback(
    async (data: Partial<T>) => {
      if (!createFn) {
        console.warn(`Create function not provided for ${moduleName}`);
        return;
      }

      setIsCreating(true);

      try {
        await createFn(data);
        toast.success(t(`${moduleName.toUpperCase()}_CREATED_SUCCESSFULLY`));

        if (onSuccess) {
          onSuccess('create');
        }
      } catch (error: any) {
        handleError(error, 'create');
      } finally {
        setIsCreating(false);
      }
    },
    [createFn, moduleName, t, onSuccess, handleError]
  );

  const update = useCallback(
    async (id: string, data: Partial<T>) => {
      if (!updateFn) {
        console.warn(`Update function not provided for ${moduleName}`);
        return;
      }

      setIsUpdating(true);

      try {
        await updateFn(id, data);
        toast.success(
          t(`${moduleName.toUpperCase()}_UPDATED_SUCCESSFULLY`) ||
            t(`${moduleName.toUpperCase()}_UPDATE_SUCCESS`)
        );

        if (onSuccess) {
          onSuccess('update');
        }
      } catch (error: any) {
        handleError(error, 'update');
      } finally {
        setIsUpdating(false);
      }
    },
    [updateFn, moduleName, t, onSuccess, handleError]
  );

  const remove = useCallback(
    async (ids: string[]) => {
      if (!deleteFn) {
        console.warn(`Delete function not provided for ${moduleName}`);
        return;
      }

      setIsDeleting(true);

      try {
        await deleteFn(ids);
        toast.success(t('RECORD_DELETED_SUCCESSFULLY'));

        if (onSuccess) {
          onSuccess('delete');
        }
      } catch (error: any) {
        handleError(error, 'delete');
      } finally {
        setIsDeleting(false);
      }
    },
    [deleteFn, moduleName, t, onSuccess, handleError]
  );

  // Enhanced handler: Unified submit for create/update
  const handleSubmitData = useCallback(
    async (
      data: Partial<T> & { id?: string },
      originalData?: T[],
      options: {
        onClose?: () => void;
        getUpdatedFields?: (original: Partial<T> | undefined, updated: Partial<T>) => Partial<T>;
        additionalPayload?: any;
      } = {}
    ) => {
      const { onClose, getUpdatedFields, additionalPayload } = options;
      const isUpdate = !!data.id;

      try {
        if (isUpdate && updateFn) {
          // Update existing record
          const original = originalData?.find((item: any) => item.id === data.id);

          // Use custom getUpdatedFields if provided, otherwise use all data
          let updatedFields = data;
          if (getUpdatedFields && original) {
            updatedFields = getUpdatedFields(original, data);
          }

          // Remove metadata fields
          const { id, createdAt, updatedAt, ...fieldsToUpdate } = updatedFields as any;

          // Only update if there are changes or additional payload
          if (Object.keys(fieldsToUpdate).length > 0 || additionalPayload) {
            await updateFn(data.id!, {
              ...fieldsToUpdate,
              ...additionalPayload,
            });
            toast.success(
              t(`${moduleName.toUpperCase()}_UPDATED_SUCCESSFULLY`) ||
                t(`${moduleName.toUpperCase()}_UPDATE_SUCCESS`)
            );
            if (onSuccess) onSuccess('update');
          }
        } else if (!isUpdate && createFn) {
          // Create new record
          const { id, ...createData } = data as any;
          await createFn({
            ...createData,
            ...additionalPayload,
          });
          toast.success(t(`${moduleName.toUpperCase()}_CREATED_SUCCESSFULLY`));
          if (onSuccess) onSuccess('create');
        }

        // Close dialog if handler provided
        if (onClose) onClose();
      } catch (error: any) {
        handleError(error, isUpdate ? 'update' : 'create');
      }
    },
    [createFn, updateFn, moduleName, t, onSuccess, handleError]
  );

  // Enhanced handler: Delete with automatic refetch
  const handleDeleteRecords = useCallback(
    async (ids: string[]) => {
      await remove(ids);
    },
    [remove]
  );

  return {
    create,
    update,
    remove,
    isCreating,
    isUpdating,
    isDeleting,
    handleSubmitData,
    handleDeleteRecords,
  };
}
