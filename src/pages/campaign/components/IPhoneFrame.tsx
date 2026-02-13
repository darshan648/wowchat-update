import { Box, useTheme, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

// iPhone Frame Component
export const IPhoneFrame = ({
  children,
  channelType,
}: {
  children: React.ReactNode;
  channelType: string;
}) => {
  const { t } = useTranslate('translation');
  const theme = useTheme();

  return (
    <Box
      sx={{
        position: 'relative',
        width: 380, // closer to iPhone 17 Pro Max ratio
        height: 700,
        borderRadius: '48px',
        backgroundColor: '#000',
        padding: '16px',
        boxShadow: '0 30px 80px rgba(0,0,0,0.6)',
        border: '10px solid #2a2a2a',
        overflow: 'hidden',
        mx: 'auto',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 10,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 120,
          height: 35,
          backgroundColor: '#0a0a0a',
          borderRadius: '20px',
          boxShadow: 'inset 0 0 3px rgba(255,255,255,0.1)',
          zIndex: 20,
        },
      }}
    >
      {/* Status Bar */}
      <Box
        sx={{
          position: 'absolute',
          top: 18,
          left: 0,
          right: 0,
          height: 24,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 3,
          color: '#fff',
          fontSize: '12px',
          fontWeight: 600,
          zIndex: 5,
        }}
      >
        <Typography variant="caption" sx={{ fontSize: 12 }}>
          11:11
        </Typography>
        <Box sx={{ display: 'flex', gap: 0.8, alignItems: 'center' }}>
          <Iconify icon="solar:network-bold" width={14} color="#fff" />
          <Iconify icon="solar:wifi-bold" width={14} color="#fff" />
          <Iconify icon="solar:battery-bold" width={18} color="#fff" />
        </Box>
      </Box>

      {/* App Header */}
      <Box
        sx={{
          position: 'absolute',
          top: 60,
          left: 0,
          right: 0,
          height: 56,
          backgroundColor: channelType === 'WHATSAPP' ? '#128C7E' : '#06C755',
          zIndex: 5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          color: '#fff',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Iconify icon="mdi:arrow-left" width={22} color="#fff" />
          <Box>
            <Typography variant="subtitle2" sx={{ color: '#fff', fontWeight: 600 }}>
              {channelType === 'WHATSAPP' ? t('WHATSAPP') : t('LINE') }
            </Typography>
            <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.8)' }}>
              {channelType === 'WHATSAPP' ? t('ONLINE') : t('ACTIVE_NOW')}
            </Typography>
          </Box>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Iconify icon="mdi:video" width={22} color="#fff" />
          <Iconify icon="mdi:phone" width={22} color="#fff" />
          <Iconify icon="mdi:dots-vertical" width={22} color="#fff" />
        </Box>
      </Box>

      {/* Screen Content */}
      <Box
        sx={{
          position: 'absolute',
          top: 116,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: channelType === 'WHATSAPP' ? '#e5ddd5' : '#f8f8f8',
          backgroundImage:
            channelType === 'WHATSAPP'
              ? 'url("data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23000000%22 fill-opacity=%220.03%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")'
              : 'none',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Message Area */}
        <Box
          sx={{
            flex: 1,
            overflow: 'auto',
            p: 2,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {children}
        </Box>

        {/* Input Area */}
        <Box
          sx={{
            padding: 2,
            backgroundColor: 'transparent',
            borderTop: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              backgroundColor: '#fff',
              borderRadius: 30,
              px: 2,
              py: 1,
              boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            }}
          >
            <Iconify icon="mdi:emoticon-outline" width={22} color="#666" />
            <Box
              component="input"
              placeholder={t('TYPE_A_MESSAGE')}
              sx={{
                flex: 1,
                border: 'none',
                outline: 'none',
                backgroundColor: 'transparent',
                fontSize: '14px',
                '&::placeholder': {
                  color: '#999',
                },
              }}
            />
            <Iconify icon="mdi:paperclip" width={22} color="#666" />
            <Iconify icon="mdi:camera" width={22} color="#666" />
            <Box
              sx={{
                backgroundColor: channelType === 'WHATSAPP' ? '#128C7E' : '#06C755',
                borderRadius: '50%',
                width: 36,
                height: 36,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Iconify icon="mdi:microphone" width={20} color="#fff" />
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
