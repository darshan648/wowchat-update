import { base64ToBlob, getBase64Info, uploadFileToGCS } from 'src/pages/chat/utils/file-upload-gsc';

// ----------------------------------------------------------------------

interface UseFileUploadParams {
  putPresignedMediaUrl: any;
}

export function useFileUpload({ putPresignedMediaUrl }: UseFileUploadParams) {
  const uploadFile = async (fileData: { fileContent: string; fileName: string }) => {
    const { mimeType } = getBase64Info(fileData.fileContent);
    const blob = base64ToBlob(fileData.fileContent);

    if (!blob) {
      throw new Error('Failed to convert base64 to Blob');
    }

    const file = new File([blob], fileData.fileName, { type: mimeType });
    const data = await putPresignedMediaUrl({ fileName: fileData.fileName });

    await uploadFileToGCS(file, data?.data?.url, data?.data?.mimeType);

    return {
      filePath: data?.data?.filePath,
      mimeType,
      fileName: fileData.fileName,
    };
  };

  const getMediaType = (mimeType: string): string => {
    const mediaType = mimeType.split('/')[0] || 'document';
    const mediaTypes = [
      { type: 'image', extensions: ['png', 'jpg', 'jpeg', 'gif', 'bmp'] },
      { type: 'audio', extensions: ['mp3', 'wav', 'ogg', 'm4a', 'flac'] },
      { type: 'video', extensions: ['mp4', 'webm', 'ogg'] },
      {
        type: 'file',
        extensions: ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt'],
      },
    ];

    return mediaTypes.find(({ type }) => type === mediaType)?.type || 'file';
  };

  const handlePasteImage = (
    e: React.ClipboardEvent,
    onFileChange: (fileData: { fileContent: string; fileName: string; isCustom: boolean }) => void
  ) => {
    const items = e.clipboardData?.items;
    if (!items) return;

    for (const item of items) {
      if (item.type.indexOf('image') !== -1) {
        const file = item.getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onload = () => {
            onFileChange({
              fileContent: reader.result as string,
              fileName: file.name,
              isCustom: false,
            });
          };
          reader.readAsDataURL(file);
        }
      }
    }
  };

  return {
    uploadFile,
    getMediaType,
    handlePasteImage,
  };
}
