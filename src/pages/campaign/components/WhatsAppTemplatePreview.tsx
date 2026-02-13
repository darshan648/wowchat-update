import { Icon } from '@iconify/react';
import React, { useState } from 'react';

import { styled, useTheme } from '@mui/material/styles';
import { Paper, Box, Avatar, Typography, InputBase, IconButton, Tooltip } from '@mui/material';

import WhatsAppTemplates from 'src/components/tamplates/media-with-link';

// Styled components for iPhone frame
const IphoneFrame = styled(Box)(({ theme }) => ({
  width: 375,
  height: 750,
  backgroundColor: '#000',
  borderRadius: 40,
  padding: 20,
  position: 'relative',
  '&::before': {
    content: '""',
    position: 'absolute',
    top: 0,
    left: '50%',
    transform: 'translateX(-50%)',
    width: 150,
    height: 25,
    backgroundColor: '#000',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    zIndex: 10,
  },
}));

const IphoneScreen = styled(Box)(({ theme }) => ({
  width: '100%',
  height: '100%',
  backgroundColor: '#f0f0f0',
  borderRadius: 30,
  overflow: 'hidden',
  position: 'relative',
  display: 'flex',
  flexDirection: 'column',
}));

const StatusBar = styled(Box)(({ theme }) => ({
  height: 44,
  backgroundColor: '#f8f8f8',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '0 16px',
  borderBottom: `1px solid ${theme.palette.divider}`,
  flexShrink: 0,
}));

const Time = styled(Typography)({
  fontWeight: 600,
  fontSize: '0.875rem',
});

const WhatsAppHeader = styled(Box)(({ theme }) => ({
  backgroundColor: '#075E54',
  color: 'white',
  padding: '16px 20px',
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  flexShrink: 0,
}));

const ChatArea = styled(Box)(({ theme }) => ({
  flex: 1,
  width: '100%',
  backgroundColor: '#e5ddd5',
  backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%239C92AC' fill-opacity='0.05' fill-rule='evenodd'/%3E%3C/svg%3E")`,
  padding: '16px 8px',
  overflowY: 'auto',
  display: 'flex',
  flexDirection: 'column',
}));

const InputArea = styled(Box)(({ theme }) => ({
  height: 62,
  backgroundColor: '#f0f0f0',
  borderTop: `1px solid ${theme.palette.divider}`,
  display: 'flex',
  alignItems: 'center',
  padding: '8px 12px',
  gap: 8,
  flexShrink: 0,
}));

type WhatsAppTemplatePreviewProps = {
  template: any;
  selectedVariables: any;
};

const WhatsAppTemplatePreview: React.FC<WhatsAppTemplatePreviewProps> = ({
  template,
  selectedVariables,
}) => {
  const theme = useTheme();
  const [currentTime] = useState(
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  return (
    <IphoneFrame>
      <IphoneScreen>
        {/* iPhone Status Bar */}
        <StatusBar>
          <Time>{currentTime}</Time>
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            <Icon icon="mdi:signal-cellular-3" width={16} />
            <Icon icon="mdi:wifi" width={16} />
            <Icon icon="mdi:battery" width={16} />
          </Box>
        </StatusBar>

        {/* WhatsApp Header */}
        <WhatsAppHeader>
          <IconButton sx={{ color: 'white' }}>
            <Icon icon="mdi:arrow-left" width={20} />
          </IconButton>
          <Avatar
            sx={{
              width: 40,
              height: 40,
              backgroundColor: theme.palette.grey[300],
            }}
          >
            <Icon icon="mdi:account" width={20} />
          </Avatar>
          <Box sx={{ flex: 1 }}>
            <Typography variant="subtitle1" fontWeight={600}>
              WhatsApp Business
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.8 }}>
              Online
            </Typography>
          </Box>
          <IconButton sx={{ color: 'white' }}>
            <Icon icon="mdi:video" width={20} />
          </IconButton>
          <IconButton sx={{ color: 'white' }}>
            <Icon icon="mdi:phone" width={20} />
          </IconButton>
          <IconButton sx={{ color: 'white' }}>
            <Icon icon="mdi:dots-vertical" width={20} />
          </IconButton>
        </WhatsAppHeader>

        {/* Chat Area */}
        <ChatArea>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-end',
              mb: 2,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-end', // 👈 align both to the right
              }}
            >
              <Box
                sx={{
                  maxWidth: '260px',
                }}
              >
                <Paper
                  sx={{
                    borderRadius: '18px 18px 4px 18px',
                    backgroundColor: '#dcf8c6',
                    padding: 2,
                    boxShadow: '0 1px 2px rgba(0,0,0,0.1)',
                  }}
                >
                  <WhatsAppTemplates templates={template} selectedVariables={selectedVariables} />
                </Paper>
              </Box>
              <Avatar
                sx={{
                  width: 28,
                  height: 28,
                  backgroundColor: theme.palette.grey[300],
                  mb: 1, // 👈 small margin between avatar and message
                  ml: 0.2,
                }}
              >
                <Icon icon="mdi:account" width={16} />
              </Avatar>
            </Box>
          </Box>
        </ChatArea>

        {/* WhatsApp Input Area - Fixed at bottom */}
        <InputArea>
          <IconButton sx={{ color: theme.palette.grey[600] }}>
            <Icon icon="mdi:plus-circle" width={24} />
          </IconButton>
          <InputBase
            placeholder="Type a message"
            sx={{
              flex: 1,
              backgroundColor: 'white',
              borderRadius: 20,
              px: 2,
              py: 1,
              fontSize: '0.875rem',
            }}
          />
          <IconButton sx={{ color: theme.palette.grey[600] }}>
            <Icon icon="mdi:microphone" width={24} />
          </IconButton>
          <IconButton sx={{ color: theme.palette.primary.main }}>
            <Icon icon="mdi:send" width={24} />
          </IconButton>
        </InputArea>
      </IphoneScreen>
    </IphoneFrame>
  );
};

export default WhatsAppTemplatePreview;
