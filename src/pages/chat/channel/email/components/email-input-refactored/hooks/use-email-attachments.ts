import { useState } from 'react';

import { useTranslate } from 'src/locales';
import { getFileIcon } from 'src/pages/chat/utils/file-icons';
import { uploadFileToGCS } from 'src/pages/chat/utils/file-upload-gsc';
import { usePutPresignedMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

export type Attachment = {
  file: File;
  preview: string;
};

export function useEmailAttachments() {
  const { t } = useTranslate('translation');
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [attachmentsGCSPath, setAttachmentsGCSPath] = useState<string[]>([]);
  const [fileSizeError, setFileSizeError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [putPresignedMediaUrl] = usePutPresignedMediaUrlMutation();

  const handleFilesChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setFileSizeError(null);
    const selectedFiles = event.target.files;
    if (!selectedFiles) return;

    const newFiles = Array.from(selectedFiles);
    const maxFileSize = 20 * 1024 * 1024;

    const totalSize =
      newFiles.reduce((acc, f) => acc + f.size, 0) +
      attachments.reduce((acc, a) => acc + a.file.size, 0);

    if (totalSize > maxFileSize) {
      setFileSizeError(t('TOTAL_FILE_SIZE_EXCEEDS_LIMIT'));
    }

    const validFiles = newFiles.filter((f) => {
      if (f.size > maxFileSize) {
        setFileSizeError(t('FILE_SIZE_EXCEEDS_LIMIT', { name: f.name }));
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) {
      event.target.value = '';
      return;
    }

    setLoading(true);
    try {
      const presignedUrls = await Promise.all(
        validFiles.map((file) =>
          putPresignedMediaUrl({ fileName: file.name, fileType: file.type }).unwrap()
        )
      );

      await Promise.all(
        validFiles.map((file, idx) =>
          uploadFileToGCS(file, presignedUrls[idx].url, presignedUrls[idx].mimeType)
        )
      );

      setAttachmentsGCSPath((prev) => [...prev, ...presignedUrls.map((u) => u.filePath)]);

      const imageAttachments = await Promise.all(
        validFiles
          .filter((f) => f.type.startsWith('image/'))
          .map(
            (file) =>
              new Promise<Attachment>((resolve) => {
                const reader = new FileReader();
                reader.onload = () => resolve({ file, preview: reader.result as string });
                reader.readAsDataURL(file);
              })
          )
      );

      const otherAttachments = await Promise.all(
        validFiles
          .filter((f) => !f.type.startsWith('image/'))
          .map(async (file) => {
            const icon = await getFileIcon(file.name);
            return { file, preview: icon || '' };
          })
      );

      setAttachments((prev) => [...prev, ...imageAttachments, ...otherAttachments]);
    } catch (error) {
      setFileSizeError(t('UPLOAD_FAILED'));
      console.error('File upload error:', error);
    } finally {
      setLoading(false);
      event.target.value = '';
    }
  };

  const handleFileRemove = (index: number) => {
    const updated = [...attachments];
    updated.splice(index, 1);
    setAttachments(updated);
    setAttachmentsGCSPath((prev) => prev.filter((_, i) => i !== index));
    setFileSizeError(null);
  };

  const clearAttachments = () => {
    setAttachments([]);
    setAttachmentsGCSPath([]);
    setFileSizeError(null);
  };

  return {
    attachments,
    attachmentsGCSPath,
    fileSizeError,
    loading,
    handleFilesChange,
    handleFileRemove,
    clearAttachments,
  };
}
