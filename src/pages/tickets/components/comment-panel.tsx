import { toast } from 'sonner';
import { useRef, useMemo, useState, useEffect, useCallback } from 'react';

import { useTheme } from '@mui/material/styles';
import {
  Box,
  Card,
  Paper,
  Avatar,
  Button,
  Divider,
  Tooltip,
  Typography,
  IconButton,
  CircularProgress,
} from '@mui/material';

import { htmlToText } from 'src/utils/commonUtils';

import { useTranslate } from 'src/locales';
import { getFileIcon } from 'src/pages/chat/utils/file-icons';
import { truncateText } from 'src/pages/chat/utils/text-formatting';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

import { Iconify } from 'src/components/iconify';
import { SafeHTML } from 'src/components/safe-html';
import { Form, Field } from 'src/components/hook-form';
import { useSettingsContext } from 'src/components/settings';

import LightboxViewer from './LightBox';
import { useComments } from '../hooks/useComments';
import { useAttechment } from '../hooks/useAttechment';

import type { ITicket } from '../tickets.types';

interface ICommentPanel {
  currentTicket: ITicket | null;
}

export const CommentPanel = ({ currentTicket }: ICommentPanel) => {
  const { t } = useTranslate('translation');
  const fileSelectRef = useRef<HTMLInputElement>(null);
  const settings = useSettingsContext();

  const {
    attachments,
    attachmentsGCSPath,
    fileSizeError,
    handleFilesChange,
    loading,
    handleFileRemove,
    isSendMessageLoading,
    handleReset,
  } = useAttechment({});

  const {
    formMethods,
    watchComment,
    scrollRef,
    commentList,
    commentListLoader,
    addCommentLoader,
    handleScroll,
    onAddCommentHandler,
    setAttachmentsGCSPath,
    setAttachments,
  } = useComments({ currentTicket, handleResetAttachment: handleReset });

  const handleAttach = useCallback(() => {
    fileSelectRef.current?.click();
  }, []);

  useEffect(() => {
    if (attachments?.length) setAttachments(attachments);
    if (attachmentsGCSPath?.length) setAttachmentsGCSPath(attachmentsGCSPath);
  }, [attachments, attachmentsGCSPath]);

  return (
    <>
      <Card
        ref={scrollRef}
        onScroll={handleScroll}
        sx={{
          maxHeight: 'calc(100vh - 220px)',
          overflowY: 'auto',
          height: '100%',
          p: 3,
        }}
      >
        {/* Header */}
        <Typography
          variant="subtitle1"
          sx={{
            fontWeight: 700,
            color: 'text.secondary',
            mb: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 1,
          }}
        >
          <Iconify icon="mdi:comment-text-multiple-outline" color="#637381" />
          {t('COMMENTS')}
        </Typography>

        {/* Add comment form */}
        <Form methods={formMethods} onSubmit={onAddCommentHandler}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Field.Editor
              name="comment"
              sx={{ maxHeight: 400 }}
              direction={settings.state.direction === 'ltr' ? 'left' : 'right'}
            />

            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Button
                variant="text"
                onClick={handleAttach}
                startIcon={<Iconify icon="eva:attach-2-fill" />}
                sx={{ textTransform: 'none' }}
              >
                {t('ATTACH_FILE')}
              </Button>

              <Button
                type="submit"
                variant="contained"
                disabled={
                  addCommentLoader ||
                  (htmlToText(watchComment).length === 0 && attachments?.length === 0)
                }
              >
                {t('POST')}
              </Button>
            </Box>

            {(attachments?.length > 0 || loading || isSendMessageLoading || fileSizeError) && (
              <DownloadGCFile
                fileDetail={attachments}
                isCreate
                handleFileRemove={handleFileRemove}
                fileSizeError={fileSizeError}
                loading={loading}
              />
            )}
          </Box>
        </Form>

        {/* Divider */}
        <Divider sx={{ my: 3 }} />

        {/* Comments List */}
        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 2, color: 'text.secondary' }}>
          {t('RECENT_COMMENTS')}
        </Typography>

        {commentList.length === 0 ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.disabled">
              {t('NO_RECORD_FOUND')}
            </Typography>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {commentList.map((comment) => (
              <CommmentRecord
                key={comment.id}
                id={comment.id}
                username={comment.userName}
                timeAgo={comment.createdAt}
                ProfileURL={comment.ProfileURL}
                comment={comment.content}
                direction={settings.state.direction}
                fileAttechment={comment.attachments}
                fileSizeError={fileSizeError}
              />
            ))}

            {commentListLoader && (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
                <CircularProgress size={24} />
              </Box>
            )}
          </Box>
        )}
      </Card>

      <input
        type="file"
        ref={fileSelectRef}
        style={{ display: 'none' }}
        onChange={handleFilesChange}
      />
    </>
  );
};

// ----------------------------------------------------------------------

export interface ICommmentRecord {
  id: string;
  username: string;
  timeAgo: string;
  ProfileURL?: string;
  comment: string;
  direction?: 'ltr' | 'rtl';
  fileAttechment?: any;
  fileSizeError?: string | null;
}

export const CommmentRecord = ({
  id,
  username,
  timeAgo,
  ProfileURL,
  comment,
  direction,
  fileAttechment,
  fileSizeError,
}: ICommmentRecord) => {
  const theme = useTheme();

  return (
    <Box
      key={id}
      sx={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 2,
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          left: 27,
          top: 55,
          bottom: -8,
          width: 2,
          bgcolor: theme.palette.divider,
        },
        '&:last-of-type::before': { display: 'none' },
      }}
    >
      {/* Avatar */}
      <Avatar
        alt={username}
        src={ProfileURL || undefined}
        sx={{
          width: 48,
          height: 48,
          border: `2px solid ${theme.palette.background.paper}`,
          zIndex: 1,
        }}
      >
        {username.charAt(0).toUpperCase()}
      </Avatar>

      {/* Comment content */}
      <Paper
        elevation={0}
        sx={{
          flex: 1,
          p: 1.5,
          borderRadius: 2,
          bgcolor:
            theme.palette.mode === 'dark'
              ? theme.palette.grey[900]
              : theme.palette.background.default,
          border: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
            {username}
          </Typography>
          <Typography variant="caption" color="text.disabled">
            {timeAgo}
          </Typography>
        </Box>

        <Typography
          variant="body2"
          component="div"
          dir={direction}
          sx={{
            mt: 0.5,
            whiteSpace: 'pre-line',
            wordBreak: 'break-word',
            color: 'text.primary',
            '& p': { m: 0 },
          }}
        >
          <SafeHTML html={comment} />
        </Typography>

        {fileAttechment && fileAttechment.length > 0 && (
          <Box sx={{ mt: 1 }}>
            <DownloadGCFile
              fileDetail={fileAttechment}
              isCreate={false}
              fileSizeError={fileSizeError}
            />
          </Box>
        )}
      </Paper>
    </Box>
  );
};

interface FileDetailBase {
  preview?: string;
  fileType?: string;
  filename?: string;
  fileUrl?: string;
  file?: File;
}

type Props = {
  fileDetail: FileDetailBase[];
  isCreate: boolean;
  handleFileRemove?: (index: number) => void;
  fileSizeError?: string | null;
  loading?: boolean | undefined;
};

const DownloadGCFile: React.FC<Props> = ({
  fileDetail,
  isCreate,
  handleFileRemove,
  fileSizeError,
  loading,
}) => {
  const theme = useTheme();
  const { t } = useTranslate('translation');
  const [getMediaUrl] = useGetMediaUrlMutation();
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState('');
  const [lightboxType, setLightboxType] = useState<'image' | 'video'>('image');

  const handleFileAction = async (fileUrl: string, fileName: string, fileType: string) => {
    if (!fileUrl) return;

    try {
      const response = await getMediaUrl({ fileName: fileUrl });
      const resolvedUrl = response?.data;
      if (!resolvedUrl) return;

      const type = fileType.toLowerCase();
      if (type.startsWith('image/') || type.startsWith('video/')) {
        setLightboxType(type.startsWith('image/') ? 'image' : 'video');
        setLightboxSrc(resolvedUrl || '');
        setLightboxOpen(true);
      } else {
        const newTab = window.open('', '_blank');
        if (newTab) {
          newTab.document.write(`
            <html><body>
              <a href="${resolvedUrl}" download="${fileName}" id="dl" style="display:none"></a>
              <script>
                document.getElementById('dl').click();
                setTimeout(() => window.close(), 1000);
              </script>
            </body></html>`);
          newTab.document.close();
        }
      }
    } catch (error) {
      console.error('Error fetching or opening file:', error);
    }
  };

  const filesToDisplay = useMemo(
    () =>
      fileDetail.map((item) => {
        if (isCreate && item.file) {
          const file = item.file;
          // const ext = file.type?.split('/').pop() || '';
          return {
            filename: file.name,
            fileType: file.type,
            fileUrl: '',
            icon: getFileIcon(file.type || file.name.split('.').pop() || ''),
            isPreviewable: file.type.startsWith('image/') || file.type.startsWith('video/'),
          };
        } else {
          // const ext = item.fileType?.split('/').pop() || '';
          return {
            filename: item.filename || '',
            fileType: item.fileType || '',
            fileUrl: item.fileUrl || '',
            icon: getFileIcon(item.fileType || item.filename?.split('.').pop() || ''),
            isPreviewable:
              item.fileType?.startsWith('image/') || item.fileType?.startsWith('video/'),
          };
        }
      }),
    [fileDetail, isCreate]
  );
  const handleFileDownload = async (fileUrl: string) => {
    try {
      if (fileUrl) {
        const url = new URL(fileUrl);
        const fileNameFromPath = url.pathname.split('/').pop() || 'download.png';
        const safeFileName = fileNameFromPath.replace(/[^a-zA-Z0-9.\-_]/g, '_'); // sanitize

        const downloadUrl = `${fileUrl}${
          fileUrl.includes('?') ? '&' : '?'
        }response-content-disposition=attachment%3B%20filename%3D${encodeURIComponent(safeFileName)}`;

        const newTab = window.open('', '_blank');
        if (newTab) {
          const htmlContent = `
          <html>
            <body>
              <a href="${downloadUrl}" download="${safeFileName}" style="display:none" id="dl"></a>
              <script>
                document.getElementById('dl').click();
                setTimeout(() => window.close(), 1000);
              </script>
            </body>
          </html>
        `;
          newTab.document.write(htmlContent);
          newTab.document.close();
        } else {
          toast.error('Popup blocked! Please allow popups for this site.');
        }
        setLightboxOpen(false);
      }
    } catch (error) {
      console.error('Error downloading the file:', error);
      toast.error('Error downloading the file. Please try again later.');
      setLightboxOpen(false);
    }
  };

  if (fileSizeError) {
    return (
      <Typography color="error" variant="body2" sx={{ mt: 1 }}>
        {fileSizeError}
      </Typography>
    );
  }

  if (loading) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
        <CircularProgress size={24} />
      </Box>
    );
  }

  return (
    <>
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
        {filesToDisplay.map((file, idx) => (
          <Paper
            key={file.filename + idx}
            elevation={0}
            sx={{
              p: 1.2,
              display: 'flex',
              alignItems: 'center',
              borderRadius: 1,
              bgcolor:
                theme.palette.mode === 'dark' ? theme.palette.grey[900] : theme.palette.grey[200],
              width: 'fit-content',
              overflow: 'hidden',
            }}
          >
            <Avatar
              variant="square"
              src={file.icon}
              alt="file icon"
              sx={{
                width: 24,
                height: 24,
                mr: 1,
                bgcolor: 'transparent',
                img: {
                  background: 'transparent !important',
                },
              }}
            />

            <Tooltip title={file?.filename}>
              <Typography
                variant="body2"
                noWrap
                sx={{
                  maxWidth: 200,
                  fontWeight: 500,
                  color:
                    theme.palette.mode === 'dark'
                      ? theme.palette.grey[100]
                      : theme.palette.grey[700],
                  mr: 1,
                }}
              >
                {truncateText(file?.filename, 15)}
              </Typography>
            </Tooltip>

            {isCreate ? (
              <Tooltip title="Remove">
                <IconButton
                  size="small"
                  onClick={() => handleFileRemove?.(idx)}
                  sx={{
                    backgroundColor:
                      theme.palette.mode === 'dark'
                        ? theme.palette.grey[800]
                        : theme.palette.background.paper,
                    boxShadow: 1,
                  }}
                >
                  <Iconify icon="mdi:close" />
                </IconButton>
              </Tooltip>
            ) : (
              <Tooltip title={t('VIEW_DOWNLOAD_FILE')}>
                <IconButton
                  size="small"
                  onClick={() => handleFileAction(file.fileUrl, file.filename, file.fileType)}
                  sx={{
                    backgroundColor:
                      theme.palette.mode === 'dark'
                        ? theme.palette.grey[800]
                        : theme.palette.background.paper,
                    boxShadow: 1,
                  }}
                >
                  <Iconify icon="mdi:download" sx={{ color: 'var(--palette-action-active)' }} />
                </IconButton>
              </Tooltip>
            )}
          </Paper>
        ))}
      </Box>

      <LightboxViewer
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        src={lightboxSrc}
        type={lightboxType}
        onDownload={() => handleFileDownload(lightboxSrc)}
      />
    </>
  );
};

export default DownloadGCFile;
