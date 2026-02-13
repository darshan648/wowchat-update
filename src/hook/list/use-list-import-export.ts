import { useState, useCallback } from 'react';

import { handleFileDownload } from 'src/utils/fileexport';

import { useTranslate } from 'src/locales';
import { uploadFileToGCS } from 'src/pages/chat/utils/file-upload-gsc';
import { usePutPresignedMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

import { toast } from 'src/components/snackbar';

import { groupErrorsByMessage } from './list-utils';
import { useListErrorHandler } from './use-list-error-handler';

/**
 * Import result type
 */
interface ImportResult {
  data: Array<{
    success: boolean;
    error?: string;
    record?: any;
  }>;
}

/**
 * Configuration for list import/export hook
 */
export interface UseListImportExportConfig {
  importFn?: (params: { filename: string; createdById?: string }) => Promise<ImportResult>;
  exportFn?: (params: { filters: any; globalSearch: string }) => Promise<{ data: { url: string } }>;
  moduleName: string;
  onImportSuccess?: () => void;
  onExportSuccess?: () => void;
  createdById?: string;
}

/**
 * Return type for list import/export hook
 */
export interface UseListImportExportReturn {
  handleImport: (file: File) => Promise<void>;
  handleExport: (filters: any, globalSearch: string) => Promise<void>;
  isImporting: boolean;
  isExporting: boolean;
}

/**
 * Reusable import/export functionality for lists
 *
 * @example
 * const { handleImport, handleExport, isImporting } = useListImportExport({
 *   importFn: importAccount,
 *   exportFn: exportAccount,
 *   moduleName: 'ACCOUNT',
 *   onImportSuccess: () => refetch(),
 * });
 */
export function useListImportExport(config: UseListImportExportConfig): UseListImportExportReturn {
  const { importFn, exportFn, moduleName, onImportSuccess, onExportSuccess, createdById } = config;
  const { t } = useTranslate('translation');
  const { handleError, getErrorMessage } = useListErrorHandler({ moduleName });

  const [putPresignedMediaUrl] = usePutPresignedMediaUrlMutation();
  const [isImporting, setIsImporting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const handleImport = useCallback(
    async (file: File) => {
      if (!importFn) {
        console.warn(`Import function not provided for ${moduleName}`);
        return;
      }

      if (!file) return;

      setIsImporting(true);

      try {
        // Step 1: Get presigned URL
        const presignRes = await putPresignedMediaUrl({ fileName: file.name }).unwrap();
        const { url, mimeType, filePath } = presignRes;

        // Step 2: Upload file to GCS
        await uploadFileToGCS(file, url, mimeType);

        // Step 3: Import file
        const res = await importFn({
          filename: filePath,
          ...(createdById ? { createdById } : {}),
        });

        // Check if all imports failed
        const allFailed = res.data.every((item: any) => item.success === false);

        if (allFailed) {
          toast.error(t(`${moduleName.toUpperCase()}_IMPORT_FAILED`));
        } else {
          toast.success(t(`${moduleName.toUpperCase()}_IMPORT_SUCCESS`));

          if (onImportSuccess) {
            onImportSuccess();
          }
        }

        // Group and display errors
        const errorGroups = groupErrorsByMessage(res.data);

        Object.entries(errorGroups).forEach(([errorMsg, names]) => {
          const translatedError = getErrorMessage({ data: { message: errorMsg } }, 'import');

          // Show errors in batches of 10
          for (let i = 0; i < names.length; i += 10) {
            const batch = names.slice(i, i + 10);
            toast.error(`${translatedError}: ${batch.join(', ')}`);
          }
        });
      } catch (err: any) {
        handleError(err, 'import');
      } finally {
        setIsImporting(false);
      }
    },
    [
      importFn,
      moduleName,
      putPresignedMediaUrl,
      createdById,
      t,
      onImportSuccess,
      getErrorMessage,
      handleError,
    ]
  );

  const handleExport = useCallback(
    async (filters: any, globalSearch: string) => {
      if (!exportFn) {
        console.warn(`Export function not provided for ${moduleName}`);
        return;
      }

      setIsExporting(true);

      try {
        const response = await exportFn({ filters, globalSearch });

        if (response?.data?.url) {
          handleFileDownload(response.data.url);
          toast.success(t(`${moduleName.toUpperCase()}_EXPORT_SUCCESS`));

          if (onExportSuccess) {
            onExportSuccess();
          }
        } else {
          throw new Error('Invalid export file URL');
        }
      } catch (err: any) {
        handleError(err, 'export');
      } finally {
        setIsExporting(false);
      }
    },
    [exportFn, moduleName, t, onExportSuccess, handleError]
  );

  return {
    handleImport,
    handleExport,
    isImporting,
    isExporting,
  };
}
