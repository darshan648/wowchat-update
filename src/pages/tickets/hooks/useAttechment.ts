import { useState, useEffect } from 'react';

import { useTranslate } from 'src/locales';
import { getFileIcon } from 'src/pages/chat/utils/file-icons';
import { uploadFileToGCS } from 'src/pages/chat/utils/file-upload-gsc';
import { usePutPresignedMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

type Attachment = {
  file: File;
  preview: string; // base64 for images, icon URL for others
};

export const useAttechment = ({ defaultAttechment }: any) => {
  const [attachments, setAttachments] = useState<any>([]);
  const [fileSizeError, setFileSizeError] = useState<string | null>(null);
  const [attachmentsGCSPath, setAttachmentsGCSPath] = useState<any>([]);
  const [loading, setLoading] = useState(false);
  const [isCreated, setIsCreated] = useState(true);
  const { t } = useTranslate('translation');

  const [putPresignedMediaUrl, { isLoading: isSendMessageLoading }] =
    usePutPresignedMediaUrlMutation();

  const handleAddAttechment = (newAttechment: any) => {
    setAttachments(newAttechment);
  };

  const handleAddGcAttechment = (newGcAttechment: any) => {
    setAttachmentsGCSPath(newGcAttechment);
  };

  const handleCreatedState = (flag: boolean) => {
    setIsCreated(flag);
  };
  useEffect(() => {
    if (defaultAttechment) {
      setIsCreated(false);
      setAttachments(defaultAttechment);
    }
  }, [defaultAttechment]);

  const handleFileRemove = (index: number) => {
    const maxFileSize = 20 * 1024 * 1024; // 18 MB

    const updatedAttachments = [...attachments];
    updatedAttachments.splice(index, 1);

    // Recalculate total file size
    const totalSize = updatedAttachments.reduce((acc, attachment) => acc + attachment.file.size, 0);

    if (totalSize <= maxFileSize) {
      setFileSizeError(null); // Clear the file size error if the total size is valid
    }

    setAttachments(updatedAttachments);
    setAttachmentsGCSPath((prev: any) => prev.filter((_: any, i: any) => i !== index));
  };

  const handleFilesChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    setFileSizeError(null); // Clear previous errors when user starts selecting new files

    const selectedFiles = event.target.files;
    if (!selectedFiles) return;

    const newFiles = Array.from(selectedFiles);
    const otherFiles: File[] = [];
    const maxFileSize = 20 * 1024 * 1024; // 18 MB

    // Calculate total size of new files
    const totalNewFilesSize = newFiles.reduce((acc, file) => acc + file.size, 0);

    // Calculate total size of existing attachments
    // const existingAttachmentsSize = attachments.reduce(
    //   (acc: any, attachment: any) => acc + attachment.file.size,
    //   0
    // );

    // Check if total size exceeds the limit
    if (totalNewFilesSize > maxFileSize) {
      setFileSizeError(t('TOTAL_FILE_SIZE_EXCEEDS_LIMIT'));
    }

    // Filter out files exceeding the size limit
    const validFiles = newFiles.filter((file) => {
      if (file.size > maxFileSize) {
        setFileSizeError(t('FILE_EXCEEDS_INDIVIDUAL_LIMIT', { fileName: file.name }));
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) {
      event.target.value = ''; // Clear input value
      return;
    }

    setLoading(true);

    try {
      const presignedUrls = await Promise.all(
        newFiles.map((file) =>
          putPresignedMediaUrl({
            fileName: file.name,
            fileType: file.type,
          }).unwrap()
        )
      );

      await Promise.all(
        newFiles.map((file, idx) =>
          uploadFileToGCS(file, presignedUrls[idx].url, presignedUrls[idx].mimeType)
        )
      );

      setAttachmentsGCSPath(presignedUrls);

      const readImagePromises = newFiles
        .map((file) => {
          if (file.type.startsWith('image/')) {
            return new Promise<Attachment>((resolve) => {
              const reader = new FileReader();
              reader.onload = () => {
                resolve({ file, preview: reader.result as string });
              };
              reader.readAsDataURL(file);
            });
          } else {
            otherFiles.push(file);
            return null;
          }
        })
        .filter(Boolean) as Promise<Attachment>[];

      const imageResults = await Promise.all(readImagePromises);
      const otherFileIcons = await Promise.all(otherFiles.map((file) => getFileIcon(file.name)));

      const otherAttachments: Attachment[] = otherFiles.map((file, index) => ({
        file,
        preview: otherFileIcons[index] || '',
      }));

      setAttachments((prev: Attachment[]) => [...imageResults, ...otherAttachments]);
      setIsCreated(true);
    } catch (error) {
      console.error('File upload failed:', error);
      setFileSizeError(t('FILE_UPLOAD_FAILED'));
    } finally {
      event.target.value = '';
      setLoading(false);
    }
  };

  const handleReset = () => {
    setAttachments([]);
    setAttachmentsGCSPath([]);
  };
  return {
    attachments,
    handleAddAttechment,
    handleAddGcAttechment,
    handleCreatedState,
    attachmentsGCSPath,
    fileSizeError,
    isCreated,
    handleFilesChange,
    loading,
    handleFileRemove,
    isSendMessageLoading,
    handleReset,
  };
};
