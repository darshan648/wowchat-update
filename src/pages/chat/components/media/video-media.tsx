import { useRef, useState, useEffect } from 'react';

import Box from '@mui/material/Box';
import { IconButton } from '@mui/material';
import Typography from '@mui/material/Typography';

import { Iconify } from 'src/components/iconify';

interface VideoThumbnailProps {
  msg: any;
  onOpenLightbox: (preview: string) => void;
}

export const VideoMedia: React.FC<VideoThumbnailProps> = ({ msg, onOpenLightbox }) => {
  const [duration, setDuration] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const handleLoadedMetadata = () => {
      if (videoRef.current) {
        setDuration(formatTime(videoRef.current.duration));
      }
    };

    const videoElement = videoRef.current;
    if (videoElement) {
      videoElement.addEventListener('loadedmetadata', handleLoadedMetadata);
    }

    return () => {
      if (videoElement) {
        videoElement.removeEventListener('loadedmetadata', handleLoadedMetadata);
      }
    };
  }, [msg]);

  const formatTime = (seconds: number): string => {
    if (isNaN(seconds)) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60)
      .toString()
      .padStart(2, '0');
    return `${mins}:${secs}`;
  };

  if (!msg?.startsWith('https://storage.googleapis.com')) return null;

  return (
    <Box
      sx={{
        position: 'relative',
        borderRadius: 1,
        cursor: 'pointer',
        objectFit: 'cover',
        overflow: 'hidden',
        '&:hover .play-icon': { opacity: 1 }, // Show play icon on hover
      }}
      onClick={() => onOpenLightbox(msg)}
    >
      {/* Video Thumbnail */}
      <video
        ref={videoRef}
        muted
        style={{
          width: '300px',
          borderRadius: '10px',
          display: 'block',
        }}
      >
        <source src={msg} type="video/mp4" />
        Your browser does not support the video tag.
      </video>

      <Box
        sx={{
          position: 'absolute',
          bottom: 0,
          left: 8,
          backgroundColor: 'rgba(0, 0, 0, 0.6)',
          padding: '2px 6px',
          borderRadius: '4px',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        <Iconify icon="mdi-video" width={24} sx={{ color: '#FFF', mr: 0.5 }} />

        <Typography variant="caption" sx={{ color: '#fff', fontWeight: 'bold' }}>
          {duration || '0:00'}
        </Typography>
      </Box>

      <Box
        className="play-icon"
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          backgroundColor: 'rgba(0, 0, 0, 0.6)', // Semi-transparent black bg
          borderRadius: '50%',
          width: 48,
          height: 48,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          opacity: 0, // Hidden by default
          transition: 'opacity 0.3s ease-in-out',
        }}
      >
        <IconButton>
          <Iconify icon="mdi-play" width={32} sx={{ color: '#FFF' }} />
        </IconButton>
      </Box>
    </Box>
  );
};
