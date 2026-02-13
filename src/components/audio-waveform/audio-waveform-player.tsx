import React, { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

interface AudioWaveformPlayerProps {
  audioUrl: string;
  isPlaying: boolean;
  onPlayPause: () => void;
  onTimeUpdate?: (currentTime: number) => void;
  onLoadedMetadata?: (duration: number) => void;
  onEnded?: () => void;
  className?: string;
  height?: number;
  width?: number;
}

export function AudioWaveformPlayer({
  audioUrl,
  isPlaying,
  onPlayPause,
  onTimeUpdate,
  onLoadedMetadata,
  onEnded,
  className,
  height = 120,
  width = 600,
}: AudioWaveformPlayerProps) {
  const { t } = useTranslate('translation');
  const theme = useTheme();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [waveformData, setWaveformData] = useState<number[]>([]);
  const [isHovering, setIsHovering] = useState(false);
  const [hoverTime, setHoverTime] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  // Format time helper
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  // Generate waveform data from audio buffer
  const generateWaveform = useCallback(async (audioElement: HTMLAudioElement) => {
    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();

      // Fetch audio data
      const response = await fetch(audioElement.src);
      const arrayBuffer = await response.arrayBuffer();
      const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

      // Extract audio data for waveform
      const channelData = audioBuffer.getChannelData(0);
      const samples = 200; // Number of waveform bars
      const blockSize = Math.floor(channelData.length / samples);
      const waveData: number[] = [];

      for (let i = 0; i < samples; i++) {
        let sum = 0;
        for (let j = 0; j < blockSize; j++) {
          sum += Math.abs(channelData[i * blockSize + j]);
        }
        waveData.push(sum / blockSize);
      }

      // Normalize the data
      const maxAmplitude = Math.max(...waveData);
      const normalizedData = waveData.map((amplitude) => amplitude / maxAmplitude);

      setWaveformData(normalizedData);
    } catch (error) {
      console.error('Error generating waveform:', error);
      // Fallback: generate realistic mock waveform data
      const waveData: number[] = [];
      for (let i = 0; i < 200; i++) {
        // Create more realistic waveform pattern
        const baseAmplitude = Math.sin(i * 0.1) * 0.3 + 0.5;
        const noise = (Math.random() - 0.5) * 0.4;
        waveData.push(Math.max(0.1, Math.min(1, baseAmplitude + noise)));
      }
      setWaveformData(waveData);
    }
  }, []);

  // Draw waveform on canvas with precision indicators and theme colors
  const drawWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || waveformData.length === 0) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: canvasWidth, height: canvasHeight } = canvas;
    const barWidth = canvasWidth / waveformData.length;
    const progressWidth = (currentTime / duration) * canvasWidth;
    const hoverWidth = isHovering ? (hoverTime / duration) * canvasWidth : -1;

    // Clear canvas
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Draw background with theme-based color
    ctx.fillStyle = theme.palette.background.neutral || '#fafafa';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw time grid lines (every 10 seconds) with theme color
    ctx.strokeStyle = theme.palette.divider || 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;
    const gridInterval = (10 / duration) * canvasWidth; // 10 seconds
    for (let x = gridInterval; x < canvasWidth; x += gridInterval) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvasHeight);
      ctx.stroke();
    }

    // Draw waveform bars with theme-based colors
    waveformData.forEach((amplitude, index) => {
      const barHeight = amplitude * canvasHeight * 0.75;
      const x = index * barWidth;
      const y = (canvasHeight - barHeight) / 2;

      // Create gradient for bars
      const gradient = ctx.createLinearGradient(0, y, 0, y + barHeight);

      if (x < progressWidth) {
        // Played portion - primary theme color gradient
        gradient.addColorStop(0, theme.palette.primary.main);
        gradient.addColorStop(0.5, theme.palette.primary.light);
        gradient.addColorStop(1, theme.palette.primary.main);
      } else if (isHovering && Math.abs(x - hoverWidth) < barWidth) {
        // Hover highlight - warning theme color
        gradient.addColorStop(0, theme.palette.warning.main);
        gradient.addColorStop(1, theme.palette.warning.dark);
      } else {
        // Unplayed portion - grey theme color
        gradient.addColorStop(0, theme.palette.grey[300]);
        gradient.addColorStop(1, theme.palette.grey[400]);
      }

      ctx.fillStyle = gradient;
      ctx.fillRect(x, y, Math.max(2, barWidth - 0.5), barHeight);
    });

    // Draw hover indicator line with theme color
    if (isHovering && hoverWidth >= 0) {
      ctx.strokeStyle = theme.palette.warning.main;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(hoverWidth, 0);
      ctx.lineTo(hoverWidth, canvasHeight);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw hover time tooltip with theme colors
      ctx.fillStyle = theme.palette.text.primary;
      ctx.fillRect(hoverWidth - 25, 5, 50, 20);
      ctx.fillStyle = theme.palette.background.paper;
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(formatTime(hoverTime), hoverWidth, 18);
    }

    // Draw current progress indicator with theme color
    ctx.strokeStyle = theme.palette.error.main;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(progressWidth, 0);
    ctx.lineTo(progressWidth, canvasHeight);
    ctx.stroke();

    // Draw progress indicator circle with theme color
    ctx.fillStyle = theme.palette.error.main;
    ctx.beginPath();
    ctx.arc(progressWidth, canvasHeight / 2, 6, 0, 2 * Math.PI);
    ctx.fill();

    // Draw time indicators with theme colors
    ctx.font = 'bold 12px Arial';

    // Current time
    ctx.textAlign = 'left';
    ctx.fillStyle = theme.palette.primary.main;
    ctx.fillText(formatTime(currentTime), 8, canvasHeight - 8);

    // Total duration
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.palette.text.secondary;
    ctx.fillText(formatTime(duration), canvasWidth - 8, canvasHeight - 8);

    // Draw precision markers (every second) with theme color
    ctx.fillStyle = theme.palette.text.disabled;
    const secondInterval = (1 / duration) * canvasWidth; // 1 second
    for (let x = secondInterval; x < canvasWidth; x += secondInterval) {
      ctx.fillRect(x, canvasHeight - 3, 1, 3);
    }
  }, [waveformData, currentTime, duration, isHovering, hoverTime, formatTime, theme]);

  // Handle waveform mouse events for precise seeking
  const handleWaveformMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseRatio = mouseX / rect.width;
    const timeAtMouse = mouseRatio * duration;

    setHoverTime(timeAtMouse);
    setIsHovering(true);

    if (isDragging && audioRef.current) {
      audioRef.current.currentTime = timeAtMouse;
      setCurrentTime(timeAtMouse);
    }
  };

  const handleWaveformMouseLeave = () => {
    setIsHovering(false);
    setIsDragging(false);
  };

  const handleWaveformMouseDown = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!audioRef.current || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const clickX = event.clientX - rect.left;
    const clickRatio = clickX / rect.width;
    const newTime = clickRatio * duration;

    setIsDragging(true);
    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  const handleWaveformMouseUp = () => {
    setIsDragging(false);
  };

  // Seek functions
  const seekBy = useCallback(
    (seconds: number) => {
      if (!audioRef.current) return;
      const newTime = Math.max(0, Math.min(duration, currentTime + seconds));
      audioRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    },
    [currentTime, duration]
  );

  // Audio event handlers
  useEffect(() => {
    if (audioRef.current && audioUrl) {
      const audio = audioRef.current;

      const handleLoadedMetadata = () => {
        setDuration(audio.duration);
        onLoadedMetadata?.(audio.duration);
      };

      const handleTimeUpdate = () => {
        setCurrentTime(audio.currentTime);
        onTimeUpdate?.(audio.currentTime);
      };

      const handleEnded = () => {
        onEnded?.();
      };

      const handleLoadedData = () => {
        generateWaveform(audio);
      };

      audio.addEventListener('loadedmetadata', handleLoadedMetadata);
      audio.addEventListener('loadeddata', handleLoadedData);
      audio.addEventListener('timeupdate', handleTimeUpdate);
      audio.addEventListener('ended', handleEnded);

      return () => {
        audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
        audio.removeEventListener('loadeddata', handleLoadedData);
        audio.removeEventListener('timeupdate', handleTimeUpdate);
        audio.removeEventListener('ended', handleEnded);
      };
    }
    return undefined;
  }, [audioUrl, generateWaveform, onTimeUpdate, onLoadedMetadata, onEnded]);

  // Global mouse up handler for dragging
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDragging(false);
    };

    if (isDragging) {
      document.addEventListener('mouseup', handleGlobalMouseUp);
      return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
    }
    return undefined;
  }, [isDragging]);

  // Draw waveform when data or progress changes
  useEffect(() => {
    drawWaveform();
  }, [drawWaveform]);

  // Sync audio play/pause state
  useEffect(() => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.play().catch(console.error);
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying]);

  return (
    <Box className={className}>
      {/* Hidden audio element */}
      <audio ref={audioRef} src={audioUrl} preload="metadata" style={{ display: 'none' }} />

      {/* Play/Pause Button */}
      <Stack direction="row" alignItems="center" justifyContent="center" sx={{ mb: 2 }}>
        <Button
          onClick={onPlayPause}
          variant="contained"
          size="large"
          sx={{
            width: 64,
            height: 64,
            borderRadius: '50%',
            minWidth: 64,
          }}
        >
          <Iconify icon={isPlaying ? 'solar:pause-bold' : 'solar:play-bold'} width={32} />
        </Button>
      </Stack>

      {/* Precision Waveform Audio Control */}
      <Box sx={{ mb: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
          <Typography variant="caption" color="text.secondary">
            {t('WAVEFORM_SEEK_INSTRUCTION')}
          </Typography>
          <Typography variant="caption" color="primary.main" fontWeight="medium">
            {isHovering ? `${t('SEEK_TO')}: ${formatTime(hoverTime)}` : t('HOVER_TO_PREVIEW')}
          </Typography>
        </Stack>

        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          onMouseDown={handleWaveformMouseDown}
          onMouseUp={handleWaveformMouseUp}
          onMouseMove={handleWaveformMouseMove}
          onMouseLeave={handleWaveformMouseLeave}
          style={{
            width: '100%',
            height: `${height}px`,
            cursor: isDragging ? 'grabbing' : isHovering ? 'grab' : 'pointer',
            borderRadius: '12px',
            backgroundColor: theme.palette.background.paper,
            border: `2px solid ${isHovering ? theme.palette.primary.main : theme.palette.divider}`,
            boxShadow: isHovering ? `0 6px 16px ${theme.palette.primary.main}30` : theme.shadows[2],
            transition: 'all 0.2s ease',
            userSelect: 'none',
          }}
        />

        {/* Precision Controls */}
        <Stack direction="row" spacing={1} sx={{ mt: 2, justifyContent: 'center' }}>
          <Button
            size="small"
            variant="outlined"
            onClick={() => seekBy(-5)}
            startIcon={<Iconify icon="solar:rewind-5-seconds-back-bold" />}
            sx={{ minWidth: 80 }}
          >
            -5s
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => seekBy(-1)}
            startIcon={<Iconify icon="solar:rewind-back-bold" />}
            sx={{ minWidth: 80 }}
          >
            -1s
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => seekBy(1)}
            endIcon={<Iconify icon="solar:rewind-forward-bold" />}
            sx={{ minWidth: 80 }}
          >
            +1s
          </Button>
          <Button
            size="small"
            variant="outlined"
            onClick={() => seekBy(5)}
            endIcon={<Iconify icon="solar:rewind-5-seconds-forward-bold" />}
            sx={{ minWidth: 80 }}
          >
            +5s
          </Button>
        </Stack>
      </Box>
    </Box>
  );
}
