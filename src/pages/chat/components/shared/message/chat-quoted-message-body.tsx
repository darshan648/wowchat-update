import { memo } from 'react';

import { Box, Stack, Typography } from '@mui/material';

import { getFileIconByExtension } from 'src/pages/chat/utils/file-icons';
import { getDirection, truncateText } from 'src/pages/chat/utils/text-formatting';
import {
  applyTemplateVariables,
  extractParametersFromSendStructure,
} from 'src/pages/chat/utils/file-upload-gsc';

import { Image } from 'src/components/image';
import { SafeHTML } from 'src/components/safe-html';
import { replaceVariables, renderTextWithLinks } from 'src/components/tamplates/media-with-link';

type Props = {
  message: any;
  me: boolean;
};

const renderTextMessage = (text: string) => (
  <Typography
    variant="body2"
    dir={getDirection(text)}
    sx={{
      fontFamily: "'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
      display: '-webkit-box',
      WebkitLineClamp: 2,
      WebkitBoxOrient: 'vertical',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
    }}
  >
    <SafeHTML html={truncateText(text, 25)} />
  </Typography>
);

const renderFileMessage = (contentType: string, text: string) => {
  const ext = contentType?.split('.').pop() || 'file';
  const icon = getFileIconByExtension(ext);

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          my: 1,
        }}
      >
        <Typography
          variant="body2"
          sx={{
            fontFamily: "'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          <SafeHTML html={contentType} />
        </Typography>
        <Image
          src={icon}
          sx={{
            maxWidth: '40px',
            width: '30px',
            height: '30px',
          }}
          alt={ext}
        />
      </Box>
      {renderTextMessage(text)}
    </Box>
  );
};

const renderTemplateMessage = (message: any) => {
  try {
    const parsedSend = JSON.parse(message.sendStructure);
    const parsedTemplate = JSON.parse(message.templateStructure);
    const parameters = extractParametersFromSendStructure(parsedSend);
    const appliedTemplates = applyTemplateVariables(parameters, parsedTemplate);
    const truncateTextByChars = (text: string, charLimit = 100) => {
      if (text.length <= charLimit) return text;
      return text.slice(0, charLimit).trimEnd() + '...';
    };

    return (
      <Box>
        {appliedTemplates.components?.map((comp: any, index: number) => {
          if (comp.type === 'HEADER' && comp.text) {
            return (
              <Typography
                key={`header-${index}`}
                variant="subtitle2"
                sx={{
                  fontWeight: 600,
                  fontFamily: "'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
                }}
              >
                {renderTextWithLinks(
                  truncateTextByChars(replaceVariables(comp.text, parameters), 50)
                )}
              </Typography>
            );
          }

          if (comp.type === 'BODY' && comp.text) {
            return (
              <Typography
                key={`body-${index}`}
                variant="body1"
                sx={{
                  whiteSpace: 'pre-line',
                  wordBreak: 'break-word',
                  mt: 1,
                  fontFamily: "'Segoe UI Emoji', 'Noto Color Emoji', sans-serif",
                }}
              >
                {renderTextWithLinks(
                  truncateTextByChars(replaceVariables(comp.text, parameters), 50)
                )}
              </Typography>
            );
          }

          return null;
        })}
      </Box>
    );
  } catch (err) {
    return null;
  }
};

export const ChatQuotedMessageBody = memo(
  function ChatQuotedMessageBody({ message, me }: Props) {
    const { text, contentType } = message;

    const renderByType = () => {
      switch (contentType) {
        case 'text':
        case 'button':
          return renderTextMessage(text);
        case 'template':
          return renderTemplateMessage(message);
        default:
          return renderFileMessage(contentType, text);
      }
    };

    return (
      <Stack
        sx={{
          p: 1,
          pb: 0.3,
          minWidth: 80,
          maxWidth: 320,
          maxHeight: 120,
          overflow: 'hidden',
          borderRadius: 1,
          typography: 'body2',
        }}
      >
        {renderByType()}
      </Stack>
    );
  },
  (prev, next) => prev.message.id === next.message.id && prev.message.text === next.message.text
);
