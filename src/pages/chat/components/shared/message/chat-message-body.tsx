import { toast } from 'sonner';
import { memo, useMemo, useState } from 'react';

import {
  Box,
  Menu,
  alpha,
  Stack,
  Tooltip,
  useTheme,
  MenuItem,
  TextField,
  Typography,
  InputAdornment,
} from '@mui/material';

import { convertUTCToLocal } from 'src/utils/format-time';

import { useTranslate } from 'src/locales';
import ExpandableText from 'src/pages/chat/components/shared/message/expandable-text';
import {
  applyTemplateVariables,
  extractParametersFromSendStructure,
} from 'src/pages/chat/utils/file-upload-gsc';

import { Iconify } from 'src/components/iconify';
import { SafeHTML } from 'src/components/safe-html';
import WhatsAppTemplates from 'src/components/tamplates/media-with-link';

import { OtherMedia } from '../../media/other.media';
import { AudioMedia } from '../../media/audio-media';
import { VideoMedia } from '../../media/video-media';

type Props = {
  message: any;
  me: boolean;
  onOpenLightbox: (value: string) => void;
  pinMessageId: string;
  attachments: any;
  isData?: boolean;
};

const LANGUAGE_OPTIONS = [
  { code: 'en', name: 'English' },
  { code: 'es', name: 'Spanish' },
  { code: 'fr', name: 'French' },
  { code: 'de', name: 'German' },
  { code: 'hi', name: 'Hindi' },
  { code: 'zh-CN', name: 'Chinese' },
  { code: 'ar', name: 'Arabic' },
  { code: 'ja', name: 'Japanese' },
  { code: 'ko', name: 'Korean' },
  { code: 'ru', name: 'Russian' },
  { code: 'pt', name: 'Portuguese' },
  { code: 'it', name: 'Italian' },
  { code: 'tr', name: 'Turkish' },
  { code: 'nl', name: 'Dutch' },
  { code: 'pl', name: 'Polish' },
  { code: 'sv', name: 'Swedish' },
  { code: 'da', name: 'Danish' },
  { code: 'fi', name: 'Finnish' },
  { code: 'no', name: 'Norwegian' },
  { code: 'he', name: 'Hebrew' },
  { code: 'th', name: 'Thai' },
  { code: 'vi', name: 'Vietnamese' },
  { code: 'id', name: 'Indonesian' },
  { code: 'ms', name: 'Malay' },
  { code: 'fil', name: 'Filipino' },
];

export const ChatMessageBody = memo(
  function ChatMessageBody({
    message,
    me,
    onOpenLightbox,
    pinMessageId,
    attachments,
    isData = true,
  }: Props) {
    const { t } = useTranslate('translation');
    const theme = useTheme();
    const [translatedText, setTranslatedText] = useState<string | null>(null);
    const [loadingTranslate, setLoadingTranslate] = useState(false);
    const [translateAnchorEl, setTranslateAnchorEl] = useState<null | Element>(null);
    const [languageSearch, setLanguageSearch] = useState('');

    const copyToClipboard = (text: string) => {
      if (!text) return;
      navigator.clipboard
        .writeText(text)
        .then(() => toast.success('Copied to clipboard'))
        .catch(console.error);
    };

    const translateMessage = async (text: string, targetLang = 'en') => {
      if (!text) return;
      try {
        setLoadingTranslate(true);
        const response = await fetch(
          `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${targetLang}&dt=t&q=${encodeURIComponent(
            text
          )}`
        );
        const data = await response.json();
        const translated = data[0].map((item: any) => item[0]).join('');
        setTranslatedText(translated);
        setTranslateAnchorEl(null);
        setLanguageSearch('');
        toast.success('Message translated');
      } catch (error) {
        console.error('Translate error:', error);
        toast.error('Translation failed');
      } finally {
        setLoadingTranslate(false);
      }
    };

    const handleTranslateClick = (event: React.MouseEvent<Element>) => {
      setTranslateAnchorEl(event.currentTarget);
      setLanguageSearch('');
    };

    const handleCloseMenu = () => {
      setTranslateAnchorEl(null);
      setLanguageSearch('');
    };

    const handleLanguageSelect = (languageCode: string) => {
      if (message.text) {
        translateMessage(message.text, languageCode);
      }
    };

    const resetTranslation = () => {
      setTranslatedText(null);
    };

    const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setLanguageSearch(event.target.value);
    };

    const filteredLanguages = useMemo(() => {
      if (!languageSearch.trim()) return LANGUAGE_OPTIONS;
      const searchTerm = languageSearch.toLowerCase();
      return LANGUAGE_OPTIONS.filter(
        (language) =>
          language.name.toLowerCase().includes(searchTerm) ||
          language.code.toLowerCase().includes(searchTerm)
      );
    }, [languageSearch]);

    const { text, id, MessageAttachment, createdAt, status, contentType, errorReason } = message;

    return (
      <Box
        sx={{
          position: 'relative',
          width: 'fit-content',
        }}
      >
        <Stack
          sx={{
            p: 1,
            pb: 0.3,
            minWidth: 80,
            maxWidth: { xs: '75vw', md: 320 },
            borderRadius: 1,
            typography: 'body2',
            bgcolor: 'background.neutral',
            position: 'relative',
            transition: 'all 0.2s',
            '&:hover .message-icon': {
              opacity: 1,
            },
            ...(me && {
              color: 'grey.800',
              bgcolor: message.isPrivate
                ? alpha(theme.palette.warning.main, 0.35)
                : 'primary.lighter',
            }),
          }}
        >
          {text && (
            <Tooltip title="Copy message">
              <Iconify
                className="message-icon"
                icon="solar:copy-bold"
                onClick={() => copyToClipboard(translatedText ? translatedText : text)}
                width={18}
                sx={{
                  position: 'absolute',
                  top: 8,
                  ...(!me && { right: -28, left: 'auto' }),
                  ...(me && { left: -28, right: 'auto' }),
                  cursor: 'pointer',
                  color: 'text.disabled',
                  opacity: 0,
                  transition: 'opacity 0.2s',
                }}
              />
            </Tooltip>
          )}

          {/* TRANSLATE ICON */}
          {text && (
            <Tooltip title="Translate message">
              <Iconify
                className="message-icon"
                icon={translatedText ? 'mdi:close-circle' : 'mdi:translate'}
                onClick={translatedText ? resetTranslation : handleTranslateClick}
                width={18}
                sx={{
                  position: 'absolute',
                  top: 8,
                  ...(!me && { right: -52, left: 'auto' }),
                  ...(me && { left: -52, right: 'auto' }),
                  cursor: 'pointer',
                  color: 'text.disabled',
                  opacity: 0,
                  transition: 'opacity 0.2s',
                }}
              />
            </Tooltip>
          )}
          {MessageAttachment && MessageAttachment?.length > 0 ? (
            <Box>
              {MessageAttachment?.map(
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

                      <SafeHTML html={text} className="message-text" />
                    </Box>
                  )
              )}
            </Box>
          ) : (
            <ExpandableText text={translatedText ? translatedText : text} />
          )}

          {message?.contentType === 'template' &&
            (() => {
              try {
                let parsedSend;
                let parsedTemplate;

                if (message?.metadata?.template?.components) {
                  parsedSend = message.metadata.template.components;
                } else if (message?.sendStructure) {
                  parsedSend = JSON.parse(message.sendStructure);
                }

                if (message?.metadata?.template?.extraData) {
                  parsedTemplate = message.metadata.template.extraData;
                } else if (message?.templateStructure) {
                  parsedTemplate = JSON.parse(message.templateStructure);
                }

                if (!parsedSend || !parsedTemplate) return null;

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
            <Box
              sx={{ mt: 0.1, alignItems: 'center', display: 'flex', justifyContent: 'flex-end' }}
            >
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
              {message.isPrivate && (
                <Tooltip title={t('PRIVATE_NOTE')}>
                  <Iconify
                    icon="material-symbols:lock-outline"
                    width={14}
                    sx={{ color: theme.palette.grey[500] }}
                  />
                </Tooltip>
              )}
              {pinMessageId === id && (
                <Iconify icon="mynaui:pin-solid" width={14} sx={{ color: 'text.disabled' }} />
              )}
              {me &&
                !message.isPrivate &&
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
        <Menu
          anchorEl={translateAnchorEl}
          open={Boolean(translateAnchorEl)}
          onClose={handleCloseMenu}
          anchorOrigin={{
            vertical: 'top',
            horizontal: me ? 'left' : 'right',
          }}
          transformOrigin={{
            vertical: 'top',
            horizontal: me ? 'right' : 'left',
          }}
          PaperProps={{
            sx: {
              maxHeight: 400,
              width: 250,
            },
          }}
        >
          <Box sx={{ px: 2, py: 1 }}>
            <TextField
              size="small"
              placeholder="Search languages..."
              value={languageSearch}
              onChange={handleSearchChange}
              fullWidth
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="eva:search-fill" width={20} />
                  </InputAdornment>
                ),
              }}
              autoFocus
            />
          </Box>
          {filteredLanguages.length > 0 ? (
            filteredLanguages.map((language) => (
              <MenuItem
                key={language.code}
                onClick={() => handleLanguageSelect(language.code)}
                disabled={loadingTranslate}
                sx={{
                  py: 1,
                  px: 2,
                }}
              >
                {language.name}
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled sx={{ py: 2, px: 2, justifyContent: 'center' }}>
              No languages found
            </MenuItem>
          )}
        </Menu>
      </Box>
    );
  },
  (prevProps, nextProps) =>
    // Only re-render if message content changes
    prevProps.message.id === nextProps.message.id &&
    prevProps.message.text === nextProps.message.text &&
    prevProps.message.content === nextProps.message.content && // Check LINE content field
    prevProps.message.status === nextProps.message.status &&
    prevProps.pinMessageId === nextProps.pinMessageId
);
