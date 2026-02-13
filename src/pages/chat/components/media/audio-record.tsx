/* eslint-disable consistent-return */
import './AudioMedia.css';

import React, { useRef, useMemo, useState, useEffect } from 'react';

import { Box, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

import { formatTime, base64ToBlobURL, getAudioDuration } from '../../utils/file-upload-gsc';

type AudioPlayerProps = {
  src?: string;
  handleChangeFile: (fileData: {
    fileContent: string;
    fileName: string;
    isCustom: boolean;
  }) => void;
  fileData: any;
  handleCancelMedia: () => void;
};

export const AudioRecord: React.FC<AudioPlayerProps> = ({
  handleChangeFile,
  fileData,
  handleCancelMedia,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleDelete = () => {
    streamRef.current = null; // Clear reference
    setIsRecording(false);
    handleCancelMedia();
  };

  async function startRecording(): Promise<void> {
    try {
      handleDelete();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream; // Store stream reference
      mediaRecorderRef.current = new MediaRecorder(stream);
      setIsRecording(true);

      const audioChunks: BlobPart[] = [];
      mediaRecorderRef.current.ondataavailable = (event: BlobEvent) => {
        audioChunks.push(event.data);
      };

      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunks);

        const reader = new FileReader();

        reader.onloadend = () => {
          const currentDate = new Date();
          const formattedDate = `${currentDate.getFullYear()}-${(currentDate.getMonth() + 1)
            .toString()
            .padStart(2, '0')}-${currentDate.getDate().toString().padStart(2, '0')}`;
          const formattedTime = `${currentDate.getHours().toString().padStart(2, '0')}-${currentDate
            .getMinutes()
            .toString()
            .padStart(2, '0')}-${currentDate.getSeconds().toString().padStart(2, '0')}`;
          const fileName = `core360_${formattedDate}_${formattedTime}.mp3`;

          handleChangeFile({
            fileContent: reader.result as string,
            fileName,
            isCustom: true,
          });
        };

        reader.readAsDataURL(audioBlob);
      };

      mediaRecorderRef.current.start();
    } catch (error) {
      console.error('Error starting recording:', error);
    }
  }

  async function stopRecording(): Promise<void> {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      // Stop the audio stream tracks
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null; // Clear reference
    }
  }

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleMetadataLoaded = () => {
      if (fileData) {
        const audioUrl = base64ToBlobURL(fileData.fileContent);
        if (audioUrl) {
          getAudioDuration(audioUrl)
            .then((dur: any) => setDuration(dur))
            .catch((error: any) => console.error('Error fetching duration:', error));
        }
      }
    };

    const handleTimeUpdate = () => {
      if (audio.duration && isFinite(audio.duration)) {
        setProgress((audio.currentTime / audio.duration) * 100);
      }
    };

    audio.addEventListener('loadedmetadata', handleMetadataLoaded);
    audio.addEventListener('timeupdate', handleTimeUpdate);

    return () => {
      audio.removeEventListener('loadedmetadata', handleMetadataLoaded);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [fileData]);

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

  const waveformBars = useMemo(() => Array.from({ length: 40 }, () => Math.random() * 20 + 5), []);

  // Dynamic waveform bars for animation
  const [waveformBars1, setWaveformBars1] = useState<number[]>([]);

  useEffect(() => {
    if (isRecording) {
      const interval = setInterval(() => {
        setWaveformBars1(Array.from({ length: 40 }, () => Math.random() * 200 + 5));
      }, 300);

      return () => clearInterval(interval);
    } else {
      setWaveformBars1([]);
    }
  }, [isRecording]);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      {(isRecording || (fileData && fileData.isCustom)) && (
        <IconButton onClick={handleDelete}>
          <Iconify icon="solar:trash-bin-trash-bold" width={20} />
        </IconButton>
      )}

      {isRecording && <Iconify icon="gg-record" sx={{ color: 'error.dark', mx: 1 }} />}

      {isRecording && (
        <Box className="waveform" sx={{ width: '200px', margin: '0 !important' }}>
          {waveformBars.map((height, i) => (
            <Box
              key={i}
              className="wave-bar"
              style={{
                height: `${height}px`,
                opacity: i / 40 < waveformBars1[i] / 100 ? 1 : 0.5,
              }}
            />
          ))}
        </Box>
      )}

      {fileData && fileData.isCustom && (
        <Box className="controls">
          <audio ref={audioRef} src={fileData.fileContent} />
          <IconButton onClick={togglePlayPause}>
            {isPlaying ? <Iconify icon="ic-baseline-pause" /> : <Iconify icon="mdi-play" />}
          </IconButton>

          <Box
            className="progress-container"
            sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
          >
            <Box className="waveform" sx={{ width: '200px', margin: '0 !important' }}>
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
              <span>
                {progress ? formatTime((duration * progress) / 100) : formatTime(duration)}
              </span>
            </Box>
          </Box>
        </Box>
      )}

      {isRecording ? (
        <IconButton onClick={stopRecording} sx={{ ml: isRecording || fileData ? 1 : 0 }}>
          <Iconify icon="ri-stop-fill" width={16} />
        </IconButton>
      ) : (
        <IconButton onClick={startRecording} sx={{ ml: isRecording || fileData ? 1 : 0 }}>
          <Iconify icon="solar:microphone-bold" />
        </IconButton>
      )}
    </Box>
  );
};
