import { useState } from 'react';

import { Box, Stack, alpha, Avatar, Tooltip, Divider, Collapse, Typography } from '@mui/material';

import { convertUTCToLocal } from 'src/utils/format-time';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { truncateText } from 'src/pages/chat/utils/text-formatting';

import { EmptyContent } from 'src/components/empty-content';
import { LoadingScreen } from 'src/components/loading-screen';

import EmailRenderer from './EmailRenderer';
import { EmailAttachment } from './email-attachment';

type Props = {
  mail?: any;
  error?: string;
  isEmpty?: boolean;
  loading?: boolean;
  renderLabel?: (id: string) => any | undefined;
  handleFileDownload?: (fileUrl: string) => void;
  participants?: any;
  loginApiData?: any;
};

export function MailDetails({
  mail,
  renderLabel,
  isEmpty,
  error,
  loading,
  handleFileDownload,
  participants,
  loginApiData,
}: Props) {
  const { t } = useTranslate('translation');

  const [showDetails, setShowDetails] = useState(false);

  if (loading) return <LoadingScreen />;
  if (error)
    return (
      <EmptyContent
        title={error}
        imgUrl={`${CONFIG.assetsDir}/assets/icons/empty/ic-email-disabled.svg`}
      />
    );
  if (isEmpty)
    return (
      <EmptyContent
        title="No conversation selected"
        description="Select a conversation to read"
        imgUrl={`${CONFIG.assetsDir}/assets/icons/empty/ic-email-selected.svg`}
      />
    );

  const isInbound = mail?.messageType === 'INBOUND';
  const isOutbound = mail?.messageType === 'OUTBOUND';

  return (
    mail && (
      <Box
        sx={{
          my: 1.5,
          mx: { xs: 1.5, sm: 2.5 },
          borderRadius: 1.5,
          bgcolor: 'background.paper',
          border: (theme) => `1px solid ${theme.palette.divider}`,
          overflow: 'hidden',
          width: 'auto',
        }}
      >
        <Stack
          spacing={1}
          sx={{ p: 2, cursor: 'pointer' }}
          onClick={() => setShowDetails(!showDetails)}
        >
          {/* Header Layout */}
          <Box display="flex" alignItems="flex-start">
            <Avatar
              alt={
                isInbound
                  ? participants?.contact?.firstName
                  : mail?.user?.firstName || loginApiData.firstName
              }
              src={
                isInbound
                  ? participants?.contact?.ProfileURL || participants?.contact?.firstName || ''
                  : mail?.user?.ProfileURL ||
                    loginApiData.ProfileURL ||
                    loginApiData.firstName ||
                    ''
              }
              sx={{ mr: 2, width: 40, height: 40, mt: 0.5 }}
            />

            <Stack flexGrow={1} minWidth={0}>
              {/* Row 1: Sender & Date */}
              <Box display="flex" alignItems="center" justifyContent="space-between" mb={0.5}>
                <Typography variant="subtitle2" noWrap sx={{ fontWeight: 600 }}>
                  {isInbound
                    ? mail?.metadata?.senderName ||
                      `${participants?.contact?.firstName ?? ''} ${participants?.contact?.lastName ?? ''}`
                    : mail?.user?.firstName
                      ? `${mail.user.firstName} ${mail.user.lastName ?? ''}`
                      : 'You'}
                </Typography>

                <Tooltip
                  title={
                    convertUTCToLocal(mail?.createdAt).date +
                    ' ' +
                    convertUTCToLocal(mail?.createdAt).time
                  }
                >
                  <Typography
                    variant="caption"
                    sx={{ color: 'text.disabled', flexShrink: 0, ml: 1 }}
                  >
                    {convertUTCToLocal(mail?.createdAt).time}
                  </Typography>
                </Tooltip>
              </Box>

              {/* Row 2: Subject */}
              <Typography
                variant="body2"
                noWrap
                sx={{
                  color: 'text.primary',
                  fontWeight: showDetails ? 600 : 400,
                }}
              >
                {mail?.metadata?.subject || mail?.subject || '(No Subject)'}
              </Typography>

              {/* Row 3: Snippet (Optional, only if collapsed? Or just keep it clean) */}
              {!showDetails && mail?.text && (
                <Typography variant="caption" color="text.secondary" noWrap sx={{ mt: 0.5 }}>
                  {truncateText(mail.text, 60)}
                </Typography>
              )}
            </Stack>
          </Box>
        </Stack>

        {/* Collapsible Content */}
        <Collapse in={showDetails} timeout="auto" unmountOnExit>
          <Box sx={{ px: 2, pb: 2 }}>
            <Divider sx={{ borderStyle: 'dashed', mb: 2 }} />

            {/* Metadata Section */}
            <Stack
              spacing={0.5}
              sx={{ mb: 2, bgcolor: 'background.neutral', p: 1.5, borderRadius: 1 }}
            >
              <Box display="flex" gap={1}>
                <Typography variant="caption" color="text.secondary" sx={{ width: 40 }}>
                  {t('FROM')}:
                </Typography>
                <Typography variant="caption" color="text.primary">
                  {mail?.from}
                </Typography>
              </Box>
              <Box display="flex" gap={1}>
                <Typography variant="caption" color="text.secondary" sx={{ width: 40 }}>
                  {t('TO')}:
                </Typography>
                <Typography variant="caption" color="text.primary">
                  {mail?.to}
                </Typography>
              </Box>
              {(mail?.metadata?.cc || mail?.ccEmails) && (
                <Box display="flex" gap={1}>
                  <Typography variant="caption" color="text.secondary" sx={{ width: 40 }}>
                    CC:
                  </Typography>
                  <Typography variant="caption" color="text.primary">
                    {mail?.metadata?.cc || mail?.ccEmails}
                  </Typography>
                </Box>
              )}
            </Stack>

            {/* Email Body */}
            <Box
              sx={{
                width: '100%',
                bgcolor: (theme) => alpha(theme.palette.grey[500], 0.04), // Subtle bg for body content area
                borderRadius: 1,
                p: 1,
                border: (theme) => `1px dashed ${theme.palette.divider}`,
              }}
            >
              <EmailRenderer
                body={mail?.metadata?.html || mail?.content || mail?.body || mail?.htmlContent}
              />
            </Box>

            {/* Attachments */}
            {(mail?.emailAttachments?.length > 0 || mail?.attachments?.length > 0) && (
              <Box mt={2}>
                <Typography variant="subtitle2" sx={{ mb: 1, fontSize: '0.75rem' }}>
                  {t('ATTACHMENTS')}
                </Typography>
                <EmailAttachment
                  attachments={mail?.emailAttachments || mail?.attachments}
                  fileUrl={false}
                  handleFileDownload={handleFileDownload}
                />
              </Box>
            )}
          </Box>
        </Collapse>
      </Box>
    )
  );
}
