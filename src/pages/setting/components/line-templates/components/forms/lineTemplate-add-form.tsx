import type { SelectChangeEvent } from '@mui/material';

import React, { useState, useEffect } from 'react';

import {
  Box,
  Select,
  MenuItem,
  useTheme,
  Typography,
  FormControl,
  useMediaQuery,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { useFilterChannelMutation } from 'src/pages/channel/slice/channelApi';

import { Iconify } from 'src/components/iconify';

import CarouselFormComponent from './carousel-form';
import ImageVideoTemplateForm from './image-video-form';

export default function AddTemplateForm() {
  const { t } = useTranslate('translation');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  // Content type selector
  const [contentType, setContentType] = useState<'image' | 'video' | 'carousel'>('image');
  const [selectedChannelId, setSelectedChannelId] = useState<string>('');
  const [getChannels, { data: channelData }] = useFilterChannelMutation();

  useEffect(() => {
    getChannels({});
  }, [getChannels]);

  // Filter for LINE channels
  const lineChannels = channelData?.list?.filter((ch: any) => ch.channelType === 'LINE') || [];

  // Handle content type change
  const handleContentTypeChange = (event: SelectChangeEvent) => {
    setContentType(event.target.value as 'image' | 'video' | 'carousel');
  };

  const handleChannelChange = (event: SelectChangeEvent) => {
    setSelectedChannelId(event.target.value);
  };

  return (
    <Box
      sx={{
        bgcolor: 'background.paper',
        fontFamily: theme.typography.fontFamily,
      }}
    >
      <Box
        sx={{
          margin: '0 auto',
          padding: isMobile ? 2.5 : 5,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            marginBottom: '24px',
            flexDirection: isMobile ? 'column' : 'row',
            gap: isMobile ? '12px' : '0',
          }}
        >
          <Typography
            sx={{
              width: isMobile ? '100%' : '160px',
              fontSize: '16px',
              color: 'text.primary',
              paddingTop: isMobile ? 0 : 1.5,
              fontWeight: isMobile ? 500 : 'normal',
            }}
          >
            {t('SELECT_CHANNEL')}
          </Typography>
          <Box sx={{ flex: 1, width: isMobile ? '100%' : 'auto' }}>
            <FormControl fullWidth={isMobile} size="small" sx={{ mb: 3 }}>
              <Select
                value={selectedChannelId}
                onChange={handleChannelChange}
                displayEmpty
                sx={{
                  bgcolor: 'background.paper',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'grey.300',
                    borderWidth: 1,
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'primary.main',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'primary.main',
                    borderWidth: 2,
                  },
                  borderRadius: 1,
                  transition: 'all 0.2s ease-in-out',
                  height: 40,
                }}
              >
                <MenuItem value="" disabled>
                  <Typography variant="body2" color="text.secondary">
                    {t('SELECT_CHANNEL')}
                  </Typography>
                </MenuItem>
                {lineChannels.map((channel: any) => (
                  <MenuItem key={channel.id} value={channel.id}>
                    {channel.channelName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'flex-start',
            marginBottom: '24px',
            flexDirection: isMobile ? 'column' : 'row',
            gap: isMobile ? '12px' : '0',
          }}
        >
          <Typography
            sx={{
              width: isMobile ? '100%' : '160px',
              fontSize: '16px',
              color: 'text.primary',
              paddingTop: isMobile ? 0 : 1.5,
              fontWeight: isMobile ? 500 : 'normal',
            }}
          >
            {t('CONTENT_TYPE')}
          </Typography>
          <Box sx={{ flex: 1, width: isMobile ? '100%' : 'auto' }}>
            <FormControl fullWidth={isMobile} size="small">
              <Select
                value={contentType}
                onChange={handleContentTypeChange}
                sx={{
                  bgcolor: 'background.paper',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'grey.300',
                    borderWidth: 1,
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'primary.main',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'primary.main',
                    borderWidth: 2,
                  },
                  borderRadius: 1,
                  transition: 'all 0.2s ease-in-out',
                  height: 40,
                }}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      mt: 0.5,
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                      borderRadius: 1,
                      '& .MuiMenuItem-root': {
                        py: 1.25,
                      },
                    },
                  },
                }}
              >
                <MenuItem value="image">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Iconify
                      icon="mdi:image-outline"
                      width={20}
                      height={20}
                      sx={{ color: 'text.secondary' }}
                    />
                    <Typography variant="body2">{t('IMAGE_TEMPLATE')}</Typography>
                  </Box>
                </MenuItem>
                <MenuItem value="video">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Iconify
                      icon="mdi:video-outline"
                      width={20}
                      height={20}
                      sx={{ color: 'text.secondary' }}
                    />
                    <Typography variant="body2">{t('VIDEO_TEMPLATE')}</Typography>
                  </Box>
                </MenuItem>
                <MenuItem value="carousel">
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Iconify
                      icon="mdi:image-multiple-outline"
                      width={20}
                      height={20}
                      sx={{ color: 'text.secondary' }}
                    />
                    <Typography variant="body2">{t('CAROUSEL_TEMPLATE')}</Typography>
                  </Box>
                </MenuItem>
              </Select>
            </FormControl>
            {!isMobile && (
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', mt: 0.5, display: 'block' }}
              >
                {t('SELECT_TYPE_OF_CONTENT')}
              </Typography>
            )}
          </Box>
        </Box>

        {contentType === 'carousel' ? (
          <CarouselFormComponent channelId={selectedChannelId} />
        ) : (
          <ImageVideoTemplateForm contentType={contentType} channelId={selectedChannelId} />
        )}
      </Box>
    </Box>
  );
}
