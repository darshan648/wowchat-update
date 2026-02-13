import { Box, Stack, Tooltip, Typography } from '@mui/material';

import { convertUTCToLocal } from 'src/utils/format-time';

import { OtherMedia } from 'src/pages/chat/components/media/other.media';
import { AudioMedia } from 'src/pages/chat/components/media/audio-media';
import { VideoMedia } from 'src/pages/chat/components/media/video-media';
import { linkify, getDirection } from 'src/pages/chat/utils/text-formatting';
import {
  applyTemplateVariables,
  extractParametersFromSendStructure,
} from 'src/pages/chat/utils/file-upload-gsc';

import { Iconify } from 'src/components/iconify';
import { SafeHTML } from 'src/components/safe-html';
import WhatsAppTemplates from 'src/components/tamplates/media-with-link';

type Props = {
  message: any;
  me: boolean;
  onOpenLightbox: (value: string) => void;
  pinMessageId: string;
  attachments: any;
  isData?: boolean;
};

export function LineMessageBody({
  message,
  me,
  onOpenLightbox,
  pinMessageId,
  attachments,
  isData = true,
}: Props) {
  const { text, id, MessageAttachment, createdAt, status, contentType, errorReason, content } =
    message;

  // Handle LINE message content - use 'content' field if 'text' is not available
  const messageContent = text || content || '';

  return (
    <Stack
      sx={{
        p: 1,
        pb: 0.3,
        minWidth: 80,
        maxWidth: 320,
        borderRadius: 1,
        typography: 'body2',
        bgcolor: 'background.neutral',
        ...(me && { color: 'grey.800', bgcolor: 'primary.lighter' }),
      }}
    >
      {MessageAttachment && MessageAttachment?.length > 0 ? (
        <Box>
          {attachments?.map(
            (msg: any, index: number) =>
              msg?.fileUrl?.startsWith('https://storage.googleapis.com') && (
                <Box key={index}>
                  {['image', 'sticker'].includes(message?.contentType) && (
                    // {message.contentType.includes('image') && (
                    <Box
                      component="img"
                      alt="Attachment"
                      src={msg.fileUrl} // Use fileUrl if available, otherwise fallback to preview
                      onClick={() => onOpenLightbox(msg.fileUrl)}
                      sx={{
                        width: 400,
                        height: 'auto',
                        borderRadius: 1,
                        cursor: 'pointer',
                        objectFit: 'cover',
                        aspectRatio: '16/11',
                        '&:hover': { opacity: 0.9 },
                      }}
                    />
                  )}
                  {message?.contentType?.includes('video') && msg?.fileUrl && (
                    <VideoMedia msg={msg?.fileUrl} onOpenLightbox={onOpenLightbox} />
                  )}

                  {message?.contentType?.includes('audio') && <AudioMedia src={msg.fileUrl} />}

                  {[
                    'application/msword',
                    'application/pdf',
                    'application/x-zip-compressed',
                    'text/javascript',
                    'application/vnd.ms-excel',
                    'text/html',
                    'application/json',
                    'audio/mpeg',
                    'document',
                  ].includes(message?.contentType) && <OtherMedia msg={msg} />}

                  {messageContent && (
                    <Typography
                      variant="body2"
                      sx={{
                        fontFamily: "'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
                        wordWrap: 'break-word',
                        overflowWrap: 'break-word',
                        mt: 1,
                      }}
                    >
                      <SafeHTML html={linkify(messageContent)} />
                    </Typography>
                  )}
                </Box>
              )
          )}
        </Box>
      ) : (
        <>
          {messageContent && (
            <Typography
              variant="body2"
              dir={getDirection(messageContent)}
              sx={{
                fontFamily: "'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
                wordWrap: 'break-word',
                whiteSpace: 'pre-line',
                overflowWrap: 'break-word',
              }}
            >
              <SafeHTML html={linkify(messageContent)} />
            </Typography>
          )}
        </>
      )}

      {message?.contentType === 'template' &&
        message?.sendStructure &&
        message?.templateStructure &&
        (() => {
          try {
            const parsedSend = JSON.parse(message.sendStructure);
            const parsedTemplate = JSON.parse(message.templateStructure);
            const parameters = extractParametersFromSendStructure(parsedSend);
            const appliedTemplates = applyTemplateVariables(parameters, parsedTemplate);

            return (
              <WhatsAppTemplates
                templates={[appliedTemplates]}
                isMessage={false}
                selectedVariables={parameters}
              />
            );
          } catch (err) {
            return null;
          }
        })()}

      {isData && (
        <Box sx={{ mt: 0.1, alignItems: 'center', display: 'flex', justifyContent: 'flex-end' }}>
          <Tooltip
            title={convertUTCToLocal(createdAt).date + ' ' + convertUTCToLocal(createdAt).time}
          >
            <Typography
              noWrap
              variant="caption"
              sx={{ color: 'text.disabled', mr: me ? 0.5 : '0' }}
            >
              {convertUTCToLocal(createdAt).time}
            </Typography>
          </Tooltip>
          {pinMessageId === id && (
            <Iconify icon="mynaui:pin-solid" width={14} sx={{ color: 'text.disabled' }} />
          )}
          {me &&
            status &&
            (status?.toLocaleLowerCase() === 'failed' ? (
              <Tooltip title={errorReason}>
                <Iconify
                  icon="mdi:alert-circle-outline"
                  width={18}
                  sx={{
                    color: 'error.main',
                    cursor: 'pointer',
                    mb: 0.3,
                  }}
                />
              </Tooltip>
            ) : (
              <Iconify
                icon={
                  status.toLocaleLowerCase() === 'delivered'
                    ? 'solar:check-read-linear'
                    : ['pending', 'sent'].includes(status.toLocaleLowerCase())
                      ? 'ic-baseline-check'
                      : 'solar:check-read-linear'
                }
                width={20}
                sx={{
                  color:
                    status.toLocaleLowerCase() === 'delivered'
                      ? 'text.disabled'
                      : ['pending', 'sent'].includes(status.toLocaleLowerCase())
                        ? 'text.disabled'
                        : '#2B8DEA',
                }}
              />
            ))}

          {me && !status && (
            <Iconify
              icon="mdi-clock-outline"
              width={20}
              sx={{
                color: 'text.disabled',
              }}
            />
          )}
        </Box>
      )}
    </Stack>
  );
}
