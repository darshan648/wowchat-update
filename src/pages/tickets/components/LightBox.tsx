import React from 'react';

import { Box, Dialog, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

interface LightboxViewerProps {
  open: boolean;
  onClose: () => void;
  onDownload: () => void;
  src: string;
  type?: 'image' | 'video';
}

const LightboxViewer: React.FC<LightboxViewerProps> = ({
  open,
  onClose,
  src,
  type = 'image',
  onDownload,
}) => (
  <Dialog
    open={open}
    onClose={onClose}
    fullScreen
    PaperProps={{ sx: { bgcolor: 'rgba(0, 0, 0, 0.9)' } }}
  >
    <IconButton
      onClick={onClose}
      sx={{
        position: 'absolute',
        top: 16,
        right: 16,
        color: 'white',
        zIndex: 10,
      }}
    >
      <Iconify icon="mdi:close" />
    </IconButton>

    <IconButton
      onClick={onDownload}
      sx={{
        position: 'absolute',
        top: 16,
        right: 64,
        color: 'white',
        zIndex: 10,
      }}
    >
      <Iconify icon="mdi:download" />
    </IconButton>

    <Box
      sx={{
        height: '100%',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {type === 'image' ? (
        <img
          src={src}
          alt="Lightbox content"
          style={{
            maxHeight: '90%',
            maxWidth: '90%',
            objectFit: 'contain',
            borderRadius: 8,
          }}
        />
      ) : (
        <video
          src={src}
          controls
          autoPlay
          style={{
            maxHeight: '90%',
            maxWidth: '90%',
            borderRadius: 8,
          }}
        />
      )}
    </Box>
  </Dialog>
);

export default LightboxViewer;
