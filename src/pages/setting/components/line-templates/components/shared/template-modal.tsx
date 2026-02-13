import type {
  Layout,
  Templates,
  SelectedTemplate,
} from 'src/pages/setting/utils/linetemplate.type';

import { Icon } from '@iconify/react';
import React, { useState } from 'react';

import {
  Box,
  Grid,
  Modal,
  Button,
  useTheme,
  Typography,
  IconButton,
  useMediaQuery,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { imageCustomeTemplates } from 'src/pages/setting/utils/templates';

import { TemplateCard } from './template-card';

export function LineTemplateModal({ isOpen, onClose, onApply, selectsize }: any) {
  const { t } = useTranslate('translation');
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isSmallMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [activeTab, setActiveTab] = useState<keyof Templates>('square');
  const [selectedTemplate, setSelectedTemplate] = useState<SelectedTemplate | null>(null);

  if (!isOpen) return null;

  const handleApply = () => {
    if (selectedTemplate) {
      onApply(selectedTemplate);
      onClose();
    }
  };

  const handleTemplateClick = (template: Layout, size: string) => {
    setSelectedTemplate({ ...template, size });
    selectsize(size);
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
      }}
    >
      <Box
        sx={{
          background: 'white',
          borderRadius: '8px',
          width: '100%',
          maxWidth: '900px',
          height: '700px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <Box
          sx={{
            padding: '28px 36px',
            borderBottom: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexShrink: 0,
          }}
        >
          <Typography
            sx={{
              fontSize: isMobile ? '20px' : '22px',
              fontWeight: '500',
              color: '#333',
              margin: 0,
            }}
          >
            {t('SELECT_TEMPLATE')}
          </Typography>
          <IconButton onClick={onClose}>
            <Icon icon="mdi:close" width="28" height="28" />
          </IconButton>
        </Box>

        <Box
          sx={{
            display: 'flex',
            flex: 1,
            overflow: 'hidden',
            flexDirection: isMobile ? 'column' : 'row',
          }}
        >
          <Box
            sx={{
              width: isMobile ? '100%' : '240px',
              background: '#f8f8f8',
              borderRight: isMobile ? 'none' : '1px solid #e0e0e0',
              display: 'flex',
              flexDirection: isMobile ? 'row' : 'column',
              overflowX: isMobile ? 'auto' : 'visible',
              flexShrink: 0,
            }}
          >
            {(['square', 'landscape', 'portrait', 'custom'] as (keyof Templates)[]).map((tab) => (
              <Button
                key={tab}
                onClick={() => setActiveTab(tab)}
                sx={{
                  padding: isMobile ? '16px 24px' : '20px 32px',
                  background: activeTab === tab ? 'white' : 'none',
                  width: isMobile ? 'auto' : '100%',
                  textAlign: 'left',
                  fontSize: '18px',
                  color: '#333',
                  fontWeight: activeTab === tab ? '500' : 'normal',
                  textTransform: 'none',
                  justifyContent: 'flex-start',
                }}
              >
                {t(tab.toUpperCase())}
              </Button>
            ))}
          </Box>

          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              padding: isMobile ? '24px' : '36px',
            }}
          >
            {imageCustomeTemplates[activeTab].map((section: any, sIdx: any) => (
              <Box key={sIdx} sx={{ marginBottom: isMobile ? '36px' : '48px' }}>
                <Typography
                  sx={{
                    fontSize: isMobile ? '16px' : '18px',
                    fontWeight: '600',
                    color: '#333',
                    marginBottom: isMobile ? '20px' : '24px',
                  }}
                >
                  {section.size}
                </Typography>
                <Grid container spacing={isMobile ? 2 : 3}>
                  {section.layouts.map((layout: any) => (
                    <Grid item xs={4} sm={3} md={2} key={layout.id}>
                      <TemplateCard
                        layout={layout}
                        isSelected={selectedTemplate?.id === layout.id}
                        onClick={() => handleTemplateClick(layout, section.size)}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Box>
            ))}
          </Box>
        </Box>

        <Box
          sx={{
            padding: isMobile ? '20px 24px' : '24px 36px',
            borderTop: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '16px',
            flexShrink: 0,
          }}
        >
          <Button onClick={onClose} variant="outlined">
            {t('CANCEL')}
          </Button>
          <Button onClick={handleApply} disabled={!selectedTemplate} variant="contained">
            {t('APPLY')}
          </Button>
        </Box>
      </Box>
    </Modal>
  );
}
