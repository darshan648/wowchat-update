import React, { useRef, useEffect } from 'react';

import { Box, Paper, Divider, Typography } from '@mui/material';

import { Iconify } from 'src/components/iconify';
import { SafeHTML } from 'src/components/safe-html';

import MessageTextInput from './MessageTextInput';

type Message = {
  from: 'user' | 'bot';
  text: string;
};

type Props = {
  isRTL: boolean;
  messages: Message[];
  message: string;
  setMessage: (msg: string) => void;
  welcomeTitle?: string;
  welcomeTagline?: string;
  isRecentMessage: boolean;
  selectedTemplate: any;
  handleChangeFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  handleSend: () => void;
  fileSelecetRef: React.RefObject<HTMLInputElement>;
  TamplateDiaLog: React.ReactNode;
  handleAttach: () => void;
  setIsOpen: (open: boolean) => void;
  isBtnDisabled: boolean;
  handleCloseChat: () => {};
  widgetColor: string;
  widgetBgColor: string;
};

const LiveChatConversation: React.FC<Props> = ({
  isRTL,
  messages,
  message,
  setMessage,
  welcomeTitle,
  welcomeTagline,
  isRecentMessage,
  selectedTemplate,
  handleChangeFile,
  handleSend,
  fileSelecetRef,
  TamplateDiaLog,
  handleAttach,
  setIsOpen,
  isBtnDisabled,
  handleCloseChat,
  widgetColor,
  widgetBgColor,
}) => {
  const endOfMessagesRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (endOfMessagesRef.current) {
      endOfMessagesRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages]);

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        width: '100%',
        borderRadius: 3,
        overflow: 'hidden',
        boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
        bgcolor: 'background.paper',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          background: widgetColor ?? '#0f172a',
          color: widgetBgColor ?? '#fff',
          px: 3,
          py: 3,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Iconify
            icon="teenyicons-left-outline"
            width={16}
            color="#fff"
            onClick={handleCloseChat}
            sx={{ cursor: 'pointer', mr: 1 }}
          />

          <Box>
            <Typography fontWeight={600} fontSize="1rem">
              {welcomeTitle || "Calm Down, We're Here"}
            </Typography>
            <Typography fontSize="0.8rem" color="rgba(255,255,255,0.8)">
              {welcomeTagline || 'Probably fixing it before you even clicked.'}
            </Typography>
          </Box>
        </Box>
      </Box>

      {/* Chat Area */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          px: 2,
          py: 2,
          bgcolor: '#f9fafb',
          direction: isRTL ? 'rtl' : 'ltr',
        }}
      >
        {messages.length === 0 ? (
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                mb: 2,
              }}
            >
              <Iconify icon="solar-chat-line-line-duotone" width={54} height={54} color="#94a3b8" />
            </Box>
            <Typography fontSize="1.25rem" color="#94a3b8" fontStyle="italic">
              No messages yet — start the conversation!
            </Typography>
          </Box>
        ) : (
          <>
            {messages.map((msg, idx) => {
              const fromBot = msg.from === 'bot';
              return (
                <Box
                  key={idx}
                  sx={{
                    display: 'flex',
                    justifyContent: fromBot
                      ? isRTL
                        ? 'flex-end'
                        : 'flex-start'
                      : isRTL
                        ? 'flex-start'
                        : 'flex-end',
                    my: 1.5,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      px: 2,
                      py: 1.5,
                      maxWidth: '75%',
                      backgroundColor: fromBot ? '#e2e8f0' : '#10b981',
                      color: fromBot ? '#1e293b' : '#fff',
                      borderRadius: fromBot
                        ? isRTL
                          ? '12px 0px 12px 12px'
                          : '0px 12px 12px 12px'
                        : isRTL
                          ? '12px 12px 0px 12px'
                          : '12px 12px 12px 0px',
                      fontSize: '1rem',
                      overflow: 'hidden',
                      wordBreak: 'break-word',
                      wordWrap: 'break-word',
                      whiteSpace: 'pre-line',
                      overflowWrap: 'break-word',
                    }}
                  >
                    <SafeHTML html={msg.text} />
                  </Typography>
                </Box>
              );
            })}
            <div ref={endOfMessagesRef} />
          </>
        )}
      </Box>

      {/* Input Area */}
      <Divider />
      {!isBtnDisabled && (
        <Box sx={{ px: 2, py: 1.5, backgroundColor: '#fff' }}>
          <Paper
            elevation={0}
            sx={{
              px: 2,
              py: 1,
              borderRadius: 2,
              border: '1px solid #e2e8f0',
              backgroundColor: '#fefefe',

              '& .MuiInputBase-root': {
                width: '100%',
              },
              '& .MuiInputBase-inputMultiline': {
                marginTop: '6px',
              },
            }}
          >
            <MessageTextInput
              message={message}
              setMessage={setMessage}
              disabled={false}
              isRecentMessage={isRecentMessage}
              selectedTemplate={selectedTemplate}
              handleChangeFile={handleChangeFile}
              handleSend={handleSend}
              fileSelecetRef={fileSelecetRef}
              TamplateDiaLog={TamplateDiaLog}
              handleAttach={handleAttach}
            />
          </Paper>
        </Box>
      )}
    </Box>
  );
};

export default LiveChatConversation;
