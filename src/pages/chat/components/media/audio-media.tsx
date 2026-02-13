/* eslint-disable consistent-return */
import './AudioMedia.css';

import React, { useRef, useMemo, useState, useEffect } from 'react';

import { Box, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

import { formatTime, getAudioDuration } from '../../utils/file-upload-gsc';

type AudioPlayerProps = {
  src: string;
};

export const AudioMedia: React.FC<AudioPlayerProps> = ({ src }) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleMetadataLoaded = () => {
      getAudioDuration(src)
        .then((dur: any) => setDuration(dur))
        .catch((error: any) => console.error('Error fetching duration:', error));
    };

    const handleTimeUpdate = () => {
      if (audio.duration && isFinite(audio.duration)) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }

      if ((audio.currentTime / audio.duration) * 100 === 100) {
        setIsPlaying(false);
      }
    };

    audio.addEventListener('loadedmetadata', handleMetadataLoaded);
    audio.addEventListener('timeupdate', handleTimeUpdate);

    return () => {
      audio.removeEventListener('loadedmetadata', handleMetadataLoaded);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [src]);

  const togglePlayPause = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  // Memoized waveform bars for stability
  const waveformBars = useMemo(() => Array.from({ length: 40 }, () => Math.random() * 20 + 5), []);

  return (
    <Box className="container">
      <Box className="player">
        <audio ref={audioRef} src={src} />
        <Box className="controls">
          <IconButton onClick={togglePlayPause} className="play-button">
            {isPlaying ? <Iconify icon="ic-baseline-pause" /> : <Iconify icon="mdi-play" />}
          </IconButton>

          <Box className="progress-container">
            <Box className="waveform" style={{ width: '200px' }}>
              {waveformBars.map((height, i) => (
                <Box
                  key={i}
                  className="wave-bar"
                  style={{
                    height: `${height}px`,
                    opacity: i / 40 < progress / 100 ? 1 : 0.5,
                  }}
                />
              ))}
            </Box>
            <Box className="time-display">
              <span>{formatTime((duration * progress) / 100)}</span>
              <span>{formatTime(duration)}</span>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};
