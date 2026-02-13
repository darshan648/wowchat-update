/**
 * File Icon Utilities
 *
 * Provides unified file icon mapping for both file extensions and MIME types.
 * This consolidates previously duplicated implementations from:
 * - components/media/other.media.tsx
 * - components/media/selected-media.tsx
 * - components/shared/message/chat-quoted-message-body.tsx
 */

/**
 * Get file icon path by file extension
 * @param extension - File extension (e.g., 'pdf', 'docx', 'jpg')
 * @returns Path to the icon SVG file
 */
export const getFileIconByExtension = (extension: string): string => {
  const ext = extension?.toLowerCase();

  switch (ext) {
    case 'doc':
    case 'docx':
      return '/assets/icons/files/ic-word.svg';

    case 'pdf':
      return '/assets/icons/files/ic-pdf.svg';

    case 'zip':
    case 'rar':
    case '7z':
      return '/assets/icons/files/ic-zip.svg';

    case 'js':
    case 'jsx':
    case 'ts':
    case 'tsx':
      return '/assets/icons/files/ic-js.svg';

    case 'xls':
    case 'xlsx':
    case 'csv':
      return '/assets/icons/files/ic-excel.svg';

    case 'html':
    case 'htm':
      return '/assets/icons/files/ic-file.svg';

    case 'mp3':
    case 'wav':
    case 'ogg':
    case 'flac':
      return '/assets/icons/files/ic-audio.svg';

    case 'png':
    case 'jpg':
    case 'jpeg':
    case 'gif':
    case 'bmp':
    case 'webp':
    case 'image':
      return '/assets/icons/files/ic-img.svg';

    case 'mp4':
    case 'mov':
    case 'avi':
    case 'mkv':
    case 'webm':
    case 'video':
      return '/assets/icons/files/ic-video.svg';

    default:
      return '/assets/icons/files/ic-file.svg';
  }
};

/**
 * Get file icon path by MIME type
 * @param mimeType - MIME type (e.g., 'application/pdf', 'image/png')
 * @returns Path to the icon SVG file
 */
export const getFileIconByMimeType = (mimeType: string): string => {
  const mime = mimeType?.toLowerCase();

  switch (mime) {
    case 'application/msword':
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return '/assets/icons/files/ic-word.svg';

    case 'application/pdf':
      return '/assets/icons/files/ic-pdf.svg';

    case 'application/x-zip-compressed':
    case 'application/zip':
    case 'application/x-rar-compressed':
    case 'application/x-7z-compressed':
      return '/assets/icons/files/ic-zip.svg';

    case 'text/javascript':
    case 'application/javascript':
    case 'application/typescript':
      return '/assets/icons/files/ic-js.svg';

    case 'application/vnd.ms-excel':
    case 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet':
    case 'text/csv':
      return '/assets/icons/files/ic-excel.svg';

    case 'text/html':
      return '/assets/icons/files/ic-file.svg';

    case 'audio/mpeg':
    case 'audio/wav':
    case 'audio/ogg':
    case 'audio/flac':
      return '/assets/icons/files/ic-audio.svg';

    case 'image/png':
    case 'image/jpeg':
    case 'image/jpg':
    case 'image/gif':
    case 'image/bmp':
    case 'image/webp':
      return '/assets/icons/files/ic-img.svg';

    case 'video/mp4':
    case 'video/quicktime':
    case 'video/x-msvideo':
    case 'video/x-matroska':
    case 'video/webm':
      return '/assets/icons/files/ic-video.svg';

    case 'application/json':
    default:
      return '/assets/icons/files/ic-file.svg';
  }
};

/**
 * Unified file icon getter - automatically detects if input is extension or MIME type
 * @param fileIdentifier - Either a file extension or MIME type
 * @returns Path to the icon SVG file
 */
export const getFileIcon = (fileIdentifier: string): string => {
  if (!fileIdentifier) {
    return '/assets/icons/files/ic-file.svg';
  }

  // If it contains '/', it's likely a MIME type
  if (fileIdentifier.includes('/')) {
    return getFileIconByMimeType(fileIdentifier);
  }

  // Otherwise, treat it as a file extension
  return getFileIconByExtension(fileIdentifier);
};
