/**
 * Shared hook for list export with consistent feedback
 * Eliminates duplicated export logic across different list views
 */

import type { UseListManagerReturn } from 'src/hook/list/use-list-manager';

import { useCallback } from 'react';

import { useTranslate } from 'src/locales';

import { validateExportParams } from '../utils/validation';
import { createErrorHandler } from '../utils/error-handler';

import type { ReportError } from '../types';

// ============================================================================
// Types
// ============================================================================

interface UseListExportWithFeedbackOptions {
  moduleName: string;
  maxExportRecords?: number;
  onExportStart?: () => void;
  onExportComplete?: () => void;
  customSuccessMessage?: string;
  customErrorMessage?: string;
}

interface UseListExportWithFeedbackReturn {
  handleExport: () => Promise<void>;
  isExporting: boolean;
}

// ============================================================================
// Hook
// ============================================================================

/**
 * Hook that wraps list manager export with consistent feedback
 *
 * @param listManager - List manager instance from useListManager
 * @param options - Configuration options
 * @returns Export handler with loading state
 *
 * @example
 * const { handleExport, isExporting } = useListExportWithFeedback(
 *   listManager,
 *   { moduleName: 'conversation' }
 * );
 *
 * <Button onClick={handleExport} disabled={isExporting}>
 *   {t('EXPORT')}
 * </Button>
 */
export function useListExportWithFeedback<T = any>(
  listManager: UseListManagerReturn<T>,
  options: UseListExportWithFeedbackOptions
): UseListExportWithFeedbackReturn {
  const {
    moduleName,
    maxExportRecords = 10000,
    onExportStart,
    onExportComplete,
    customSuccessMessage,
    customErrorMessage,
  } = options;

  const { t } = useTranslate('translation');
  const errorHandler = createErrorHandler(moduleName, t);

  const handleExport = useCallback(async () => {
    try {
      // Validate export prerequisites
      const validation = validateExportParams(listManager.totalCount, maxExportRecords);
      if (!validation.valid) {
        errorHandler.handleErrorWithMessage(
          { error: validation.error },
          t(validation.error || 'EXPORT_VALIDATION_FAILED'),
          'export-validation'
        );
        return;
      }

      // Notify export start
      if (onExportStart) {
        onExportStart();
      }

      // Perform export
      await listManager.handleExport();

      // Show success message
      const successMessage = customSuccessMessage || `${moduleName.toUpperCase()}_EXPORT_SUCCESS`;
      errorHandler.handleSuccess(successMessage);

      // Notify export complete
      if (onExportComplete) {
        onExportComplete();
      }
    } catch (err) {
      // Handle error
      const error = err as ReportError;

      if (customErrorMessage) {
        errorHandler.handleErrorWithMessage(error, customErrorMessage, 'export');
      } else {
        errorHandler.handleError(error, 'export');
      }

      console.error(`${moduleName} export failed:`, err);
    }
  }, [
    listManager,
    moduleName,
    maxExportRecords,
    onExportStart,
    onExportComplete,
    customSuccessMessage,
    customErrorMessage,
    errorHandler,
    t,
  ]);

  return {
    handleExport,
    isExporting: listManager.isExporting,
  };
}

// ============================================================================
// Variant Hooks
// ============================================================================

/**
 * Simplified version for basic export needs
 */
export function useSimpleExport<T = any>(
  listManager: UseListManagerReturn<T>,
  moduleName: string
): () => Promise<void> {
  const { handleExport } = useListExportWithFeedback(listManager, { moduleName });
  return handleExport;
}

/**
 * Export with loading indicator
 */
export function useExportWithLoading<T = any>(
  listManager: UseListManagerReturn<T>,
  moduleName: string,
  setLoading: (loading: boolean) => void
): () => Promise<void> {
  const { handleExport } = useListExportWithFeedback(listManager, {
    moduleName,
    onExportStart: () => setLoading(true),
    onExportComplete: () => setLoading(false),
  });

  return handleExport;
}
