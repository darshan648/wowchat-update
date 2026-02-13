/**
 * Hook for managing call recording playback
 * Extracts audio player logic from use-call-log-list for better separation of concerns
 */

import { toast } from 'sonner';
import { useState, useCallback } from 'react';

import { useTranslate } from 'src/locales';

import type { CallLogTransformed, CallRecordingState, CallRecordingHandlers } from '../../../types';

// ============================================================================
// Types
// ============================================================================

interface UseCallRecordingOptions {
  data: CallLogTransformed[];
  onRecordingOpen?: (recording: CallLogTransformed) => void;
  onRecordingClose?: () => void;
}

interface UseCallRecordingReturn extends CallRecordingState, CallRecordingHandlers {
  // Combined state and handlers
}

// ============================================================================
// Hook
// ============================================================================

/**
 * Hook for managing call recording playback state and actions
 *
 * @param options - Configuration options
 * @returns Recording state and handler functions
 *
 * @example
 * const recording = useCallRecording({ data: listManager.data });
 *
 * <TableCustom
 *   playCallRecording={recording.handleCallRecording}
 *   currentlyPlayingId={recording.currentlyPlayingId}
 * />
 *
 * <RightDrawer
 *   open={recording.recordingModalOpen}
 *   onClose={recording.handleCloseModal}
 * >
 *   {recording.audioUrl && (
 *     <audio controls>
 *       <source src={recording.audioUrl} type="audio/wav" />
 *     </audio>
 *   )}
 * </RightDrawer>
 */
export function useCallRecording(options: UseCallRecordingOptions): UseCallRecordingReturn {
  const { data, onRecordingOpen, onRecordingClose } = options;
  const { t } = useTranslate('translation');

  // ============================================================================
  // State
  // ============================================================================

  const [currentlyPlayingId, setCurrentlyPlayingId] = useState<string | null>(null);
  const [recordingModalOpen, setRecordingModalOpen] = useState(false);
  const [currentRecording, setCurrentRecording] = useState<CallLogTransformed | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isRecordingLoading, setIsRecordingLoading] = useState(false);

  // ============================================================================
  // Handlers
  // ============================================================================

  /**
   * Opens recording modal for a specific call log
   */
  const handleCallRecording = useCallback(
    (id: string) => {
      const selectedRecord = data.find((log) => log.id === id);

      if (!selectedRecord) {
        console.warn('Call log not found:', id);
        toast.error(t('CALL_LOG_NOT_FOUND'));
        return;
      }

      if (!selectedRecord.recordingUrl) {
        console.warn('No recording available for call log:', id);
        toast.error(t('NO_RECORDING_FOUND'));
        return;
      }

      setCurrentRecording(selectedRecord);
      setRecordingModalOpen(true);
      setAudioUrl(selectedRecord.recordingUrl);
      setCurrentlyPlayingId(id);

      // Notify parent component
      if (onRecordingOpen) {
        onRecordingOpen(selectedRecord);
      }
    },
    [data, t, onRecordingOpen]
  );

  /**
   * Closes recording modal and resets state
   */
  const handleCloseModal = useCallback(() => {
    setRecordingModalOpen(false);
    setCurrentRecording(null);
    setAudioUrl(null);
    setCurrentlyPlayingId(null);
    setIsRecordingLoading(false);

    // Notify parent component
    if (onRecordingClose) {
      onRecordingClose();
    }
  }, [onRecordingClose]);

  /**
   * Downloads the current recording
   */
  const handleDownload = useCallback(() => {
    if (!audioUrl || !currentRecording) {
      toast.error(t('NO_RECORDING_TO_DOWNLOAD'));
      return;
    }

    try {
      const link = document.createElement('a');
      link.href = audioUrl;

      // Generate filename with call details
      const date = new Date(currentRecording.callDateTs).toISOString().split('T')[0];
      const filename = `call-recording-${currentRecording.id}-${date}.wav`;
      link.download = filename;

      // Trigger download
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast.success(t('DOWNLOAD_CALL_RECORDING_SUCCESSFULLY'));
    } catch (error) {
      console.error('Failed to download recording:', error);
      toast.error(t('DOWNLOAD_CALL_RECORDING_FAILED'));
    }
  }, [audioUrl, currentRecording, t]);

  // ============================================================================
  // Return
  // ============================================================================

  return {
    // State
    currentlyPlayingId,
    recordingModalOpen,
    currentRecording,
    audioUrl,
    isRecordingLoading,

    // Handlers
    handleCallRecording,
    handleCloseModal,
    handleDownload,
  };
}

// ============================================================================
// Utility Functions
// ============================================================================

/**
 * Checks if a call log has a recording available
 */
export function hasRecording(callLog: CallLogTransformed): boolean {
  return !!(callLog.recordingUrl && callLog.recordingUrl.trim() !== '');
}

/**
 * Gets recording duration from audio URL (if available in metadata)
 */
export function getRecordingDuration(callLog: CallLogTransformed): number | null {
  // This would typically come from the API
  // For now, return the call duration
  return callLog.duration || null;
}

/**
 * Formats recording filename
 */
export function formatRecordingFilename(callLog: CallLogTransformed): string {
  const date = new Date(callLog.callDateTs).toISOString().split('T')[0];
  return `call-recording-${callLog.id}-${date}.wav`;
}
