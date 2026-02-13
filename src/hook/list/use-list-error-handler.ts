import { useCallback } from 'react';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

/**
 * Configuration for list error handler
 */
export interface UseListErrorHandlerConfig {
  moduleName: string;
  customErrorMap?: Record<string, string>;
}

/**
 * Return type for list error handler
 */
export interface UseListErrorHandlerReturn {
  handleError: (
    error: any,
    operation: 'create' | 'update' | 'delete' | 'import' | 'export'
  ) => void;
  getErrorMessage: (
    error: any,
    operation: 'create' | 'update' | 'delete' | 'import' | 'export'
  ) => string;
}

/**
 * Centralized error handling and message translation for list operations
 */
export function useListErrorHandler(config: UseListErrorHandlerConfig): UseListErrorHandlerReturn {
  const { moduleName, customErrorMap = {} } = config;
  const { t } = useTranslate('translation');

  const getGenericError = useCallback(
    (operation: 'create' | 'update' | 'delete' | 'import' | 'export'): string => {
      const moduleUpper = moduleName.toUpperCase();

      switch (operation) {
        case 'create':
          return t(`${moduleUpper}_CREATION_FAILED`);
        case 'update':
          return t(`${moduleUpper}_UPDATION_FAILED`) || t(`${moduleUpper}_UPDATE_FAILED`);
        case 'delete':
          return t('RECORD_DELETION_FAILED');
        case 'import':
          return t(`${moduleUpper}_IMPORT_FAILED`);
        case 'export':
          return t(`${moduleUpper}_EXPORT_FAILED`);
        default:
          return t('OPERATION_FAILED');
      }
    },
    [moduleName, t]
  );

  const getErrorMessage = useCallback(
    (error: any, operation: 'create' | 'update' | 'delete' | 'import' | 'export'): string => {
      const errorMessage = error?.data?.message || error?.data?.error || error?.message || '';
      const msg = errorMessage.toLowerCase();

      // Check custom error mappings first
      for (const [pattern, translationKey] of Object.entries(customErrorMap)) {
        if (msg.includes(pattern.toLowerCase())) {
          return t(translationKey);
        }
      }

      // Database / internal errors → show generic failure only
      if (
        msg.includes('database') ||
        msg.includes('db') ||
        msg.includes('sql') ||
        msg.includes('constraint') ||
        msg.includes('duplicate key') ||
        msg.includes('internal server error')
      ) {
        return getGenericError(operation);
      }

      // Common business errors
      if (msg.includes('phone') && msg.includes('exists')) {
        return t('PHONE_ALREADY_EXISTS');
      }

      if (msg.includes('email') && msg.includes('exists')) {
        return t('EMAIL_ALREADY_EXISTS');
      }

      if (msg.includes('username') && msg.includes('exists')) {
        return t('USERNAME_ALREADY_EXISTS');
      }

      if (msg.includes('not found')) {
        return t('RECORD_NOT_FOUND');
      }

      if (msg.includes('permission') || msg.includes('unauthorized')) {
        return t('PERMISSION_DENIED');
      }

      // Default fallback
      return getGenericError(operation);
    },
    [customErrorMap, getGenericError, t]
  );

  const handleError = useCallback(
    (error: any, operation: 'create' | 'update' | 'delete' | 'import' | 'export') => {
      const errorMsg = getErrorMessage(error, operation);
      toast.error(errorMsg);

      // Log error for debugging
      console.error(`${moduleName} ${operation} error:`, error);
    },
    [getErrorMessage, moduleName]
  );

  return {
    handleError,
    getErrorMessage,
  };
}
