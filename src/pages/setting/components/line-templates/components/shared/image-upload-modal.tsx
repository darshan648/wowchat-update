import type { ChangeEvent } from 'react';

import { toast } from 'sonner';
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

export function ImageUploadModal({
  isOpen,
  onClose,
  numSections,
  uploadedImages,
  onImagesUpdate,
  size,
}: any) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [tempImages, setTempImages] = useState<(string | null)[]>([...uploadedImages]);
  const { t } = useTranslate('translation');

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>, index: number) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const match = size.match(/(\d+)\s*[×x]\s*(\d+)/i);

    if (!match) {
      toast.error(t('INVALID_IMG_FORMATE'));
      return;
    }

    const width = parseInt(match[1], 10);
    const height = parseInt(match[2], 10);
    const MAX_WIDTH = width;
    const MAX_HEIGHT = height;

    try {
      if (file.size > 5 * 1024 * 1024) {
        toast.error(t('INVALID_IMG_FORMATE'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          if (img.width !== MAX_WIDTH || img.height !== MAX_HEIGHT) {
            toast.error(t('INVALID_IMG_FORMATE'));
            return;
          }

          const newImages = [...tempImages];
          newImages[index] = event.target?.result as string;
          setTempImages(newImages);
          toast.success(t('ADD_IMG_TEMPLATE'));
        };

        img.onerror = () => {
          toast.error('Error loading image. Please try again.');
        };

        if (typeof event.target?.result === 'string') {
          img.src = event.target.result;
        }
      };

      reader.onerror = () => {
        toast.error('Error reading file. Please try again.');
      };

      reader.readAsDataURL(file);
    } catch (error) {
      console.error('Error handling file selection:', error);
      toast.error('Error processing image. Please try again.');
    }
  };

  // const handleRemoveImage = (index: number) => {
  //   const newImages = [...tempImages];
  //   newImages[index] = null;
  //   setTempImages(newImages);
  //   toast.info(`Removed image from section ${index + 1}.`);
  // };

  const handleApply = () => {
    onImagesUpdate(tempImages);
    onClose();
  };

  const handleCancel = () => {
    setTempImages([...uploadedImages]);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal
      open={isOpen}
      onClose={handleCancel}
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
          maxWidth: '700px',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.15)',
        }}
      >
        <Box
          sx={{
            padding: '28px 36px',
            borderBottom: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography sx={{ fontSize: '22px', fontWeight: '500', color: '#333' }}>
            {t('UPLOAD_IMAGES_SECTIONS', { numSections })}
          </Typography>
          <IconButton onClick={handleCancel}>
            <Icon icon="mdi:close" width="28" height="28" />
          </IconButton>
        </Box>

        <Box sx={{ flex: 1, overflowY: 'auto', padding: '36px' }}>
          <Grid container spacing={3}>
            {Array.from({ length: numSections }).map((_, index) => (
              <Grid item xs={12} sm={6} key={index}>
                <Box
                  sx={{
                    border: '2px dashed #d0d0d0',
                    borderRadius: '8px',
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minHeight: '200px',
                    position: 'relative',
                    background: tempImages[index] ? 'white' : '#fafafa',
                  }}
                >
                  {tempImages[index] ? (
                    <>
                      <Box
                        component="img"
                        src={tempImages[index] || ''}
                        alt={`Section ${index + 1}`}
                        sx={{
                          width: '100%',
                          height: '180px',
                          objectFit: 'cover',
                          borderRadius: '4px',
                        }}
                        onError={(e) => {
                          console.error('Error loading image:', e);
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          toast.error('Error displaying image.');
                        }}
                      />
                      <Box
                        sx={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          display: 'flex',
                          gap: '8px',
                        }}
                      >
                        <IconButton
                          onClick={() => {
                            const fileInput = document.getElementById(
                              `fileInput-${index}`
                            ) as HTMLInputElement;
                            fileInput?.click();
                          }}
                          sx={{
                            background: 'white',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                            padding: '8px',
                          }}
                        >
                          <Icon icon="mdi:pencil" width="20" height="20" />
                        </IconButton>
                        {/* <IconButton
                          onClick={() => handleRemoveImage(index)}
                          sx={{
                            background: 'white',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                            padding: '8px',
                          }}
                        >
                          <Icon icon="mdi:delete" width="20" height="20" color="#d32f2f" />
                        </IconButton> */}
                      </Box>
                      <Typography sx={{ fontSize: '12px', color: '#666', marginTop: '8px' }}>
                        {t('SECTION')} {index + 1}
                      </Typography>
                    </>
                  ) : (
                    <>
                      <Icon icon="mdi:cloud-upload" width="48" height="48" color="#999" />
                      <Typography
                        sx={{
                          fontSize: '16px',
                          color: '#666',
                          marginTop: '12px',
                          marginBottom: '8px',
                        }}
                      >
                        {t('SECTION')} {index + 1}
                      </Typography>
                      <Button
                        onClick={() => {
                          const fileInput = document.getElementById(
                            `fileInput-${index}`
                          ) as HTMLInputElement;
                          fileInput?.click();
                        }}
                        sx={{
                          background: '#1976d2',
                          color: 'white',
                          padding: '8px 20px',
                          textTransform: 'none',
                        }}
                      >
                        {t('CHOOSE_IMAGE')}
                      </Button>
                      <Typography sx={{ fontSize: '12px', color: '#999', marginTop: '8px' }}>
                        {/* JPG, PNG (Max 5MB, exactly {size}) */}
                        {t('JPG_PNG_MAX_5MB_EXACTLY_SIZE', { size })}
                      </Typography>
                    </>
                  )}
                  <input
                    type="file"
                    id={`fileInput-${index}`}
                    style={{ display: 'none' }}
                    accept="image/*"
                    onChange={(e) => handleFileSelect(e, index)}
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
        </Box>

        <Box
          sx={{
            padding: '24px 36px',
            borderTop: '1px solid #e0e0e0',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Typography
            sx={{
              fontSize: '14px',
              color:
                tempImages.filter((img) => img !== null).length === numSections
                  ? '#4caf50'
                  : '#999',
            }}
          >
            {tempImages.filter((img) => img !== null).length}/{numSections} {t('IMAGES_UPLOADED')}
          </Typography>
          <Box sx={{ display: 'flex', gap: '16px' }}>
            <Button
              onClick={handleCancel}
              sx={{
                background: '#e0e0e0',
                color: 'white',
                padding: '14px 28px',
                textTransform: 'none',
              }}
            >
              {t('CANCEL')}
            </Button>
            <Button
              onClick={handleApply}
              disabled={tempImages.filter((img) => img !== null).length !== numSections}
              sx={{
                background:
                  tempImages.filter((img) => img !== null).length === numSections
                    ? '#113e79ff'
                    : '#cccccc',
                color: 'white',
                padding: '14px 28px',
                textTransform: 'none',
                '&:disabled': {
                  cursor: 'not-allowed',
                  opacity: 0.6,
                },
              }}
            >
              {t('APPLY')}
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
}
