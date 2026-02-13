import { useRef, useEffect, useCallback } from 'react';

import { Box, Button, Dialog, Typography, Divider, CircularProgress } from '@mui/material';

import { htmlToText } from 'src/utils/commonUtils';

import { useTranslate } from 'src/locales';
import { useComments } from 'src/pages/tickets/hooks/useComments';
import { useAttechment } from 'src/pages/tickets/hooks/useAttechment';
import DownloadGCFile, { CommmentRecord } from 'src/pages/tickets/components/comment-panel';

import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';
import { useSettingsContext } from 'src/components/settings';
import { RightDrawer } from 'src/components/right-drawer/RightDrawer';

type Props = {
  open: boolean;
  onClose: () => void;
  selectedTicket?: any;
};

export function TicketComment({ open, onClose, selectedTicket }: Props) {
  const { t } = useTranslate('translation');
  const fileSelectRef = useRef<HTMLInputElement>(null);

  const settings = useSettingsContext();

  const {
    attachments,
    // handleAddAttechment,
    attachmentsGCSPath,
    fileSizeError,
    // isCreated,
    handleFilesChange,
    loading,
    handleFileRemove,
    isSendMessageLoading,
    handleReset,
  } = useAttechment({});

  const {
    formMethods,
    watchComment,
    addCommentLoader,
    onAddCommentHandler,
    // attachmentsGCSPath,
    setAttachmentsGCSPath,
    // attachments,
    setAttachments,
    commentList,
    commentListLoader,
    scrollRef,
    handleScroll,
  } = useComments({ currentTicket: selectedTicket, handleResetAttachment: handleReset, onClose });

  const handleAttach = useCallback(() => {
    fileSelectRef.current?.click();
  }, []);

  useEffect(() => {
    if (attachments?.length) {
      setAttachments(attachments);
    }

    if (attachmentsGCSPath?.length) {
      setAttachmentsGCSPath(attachmentsGCSPath);
    }
  }, [attachments, attachmentsGCSPath]);

  return (
    <RightDrawer
      open={open}
      onClose={onClose}
      title={
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Iconify icon="mdi-comments-outline" color="text.secondary" />
          <Typography color="textSecondary" sx={{ fontWeight: 600 }}>
            {t('ADD')} {t('COMMENTS')}
          </Typography>
        </Box>
      }
    >
      <Form methods={formMethods} onSubmit={onAddCommentHandler}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <Field.Editor
            name="comment"
            sx={{ maxHeight: 480 }}
            direction={settings.state.direction === 'ltr' ? 'left' : 'right'}
          />

          <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center' }}>
            <Button
              variant="text"
              onClick={handleAttach}
              startIcon={<Iconify icon="eva:attach-2-fill" />}
              sx={{ textTransform: 'none' }}
            >
              {t('ATTACH_FILE')}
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
          <input
            type="file"
            ref={fileSelectRef}
            style={{ display: 'none' }}
            onChange={handleFilesChange}
          />

          <Button
            type="submit"
            variant="contained"
            sx={{ alignSelf: 'end', mb: 1 }}
            disabled={addCommentLoader || htmlToText(watchComment).length === 0}
          >
            {t('POST')}
          </Button>
        </Box>
      </Form>

      <Divider sx={{ my: 3 }} />

      <Box
        ref={scrollRef}
        onScroll={handleScroll}
        sx={{
          flex: 1,
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
          maxHeight: 'calc(100vh - 400px)', // Adjust based on header/form height
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.secondary' }}>
          {t('RECENT_COMMENTS')}
        </Typography>

        {commentList.length === 0 ? (
          <Box sx={{ py: 4, textAlign: 'center' }}>
            <Typography variant="body2" color="text.disabled">
              {t('NO_RECORD_FOUND')}
            </Typography>
          </Box>
        ) : (
          commentList.map((comment) => (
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
          ))
        )}

        {commentListLoader && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 2 }}>
            <CircularProgress size={24} />
          </Box>
        )}
      </Box>
    </RightDrawer>
  );
}
