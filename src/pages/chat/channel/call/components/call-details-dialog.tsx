import { useState, useEffect } from 'react';

import {
  Box,
  Table,
  Paper,
  Dialog,
  TableRow,
  useTheme,
  TableBody,
  TableCell,
  Typography,
  IconButton,
  TableContainer,
} from '@mui/material';

import { convertUTCToLocal } from 'src/utils/format-time';

import { useTranslate } from 'src/locales';
import { useGetCallStreamRecordingMutation } from 'src/pages/chat/slice/chatApi';

import { Iconify } from 'src/components/iconify';

type Props = {
  open: boolean;
  onClose: () => void;
  selectedCallDetails: any;
};

const callTypeMappings = {
  '0': 'Incoming Call',
  '1': 'Outgoing Call',
  '2': 'Internal Call',
  '3': 'Missed Call',
  '4': 'Voicemail',
};

function formatTimestamp(timestamp: string) {
  const date = new Date(Number(timestamp) * 1000);
  return date.toISOString().replace('T', ' ').split('.')[0] + ' UTC';
}

const updateCallDetails = (selectedCallDetails: any) => {
  if (!selectedCallDetails) return null;

  const localTime = convertUTCToLocal(selectedCallDetails?.createdAt);
  return {
    // id: selectedCallDetails.id,
    DATE_TIME: `${localTime.date} ${localTime.time}`,
    FROM: selectedCallDetails.source,
    TO: selectedCallDetails.destination,
    DIDID: selectedCallDetails.didId || 'N/A',
    CALLTYPE:
      callTypeMappings[selectedCallDetails.callType as keyof typeof callTypeMappings] ||
      'Unknown Type',
    DURATION: `${selectedCallDetails.duration}`,
    TALK_TIME: `${selectedCallDetails.billSec}`,
    STATUS: selectedCallDetails.status || 'Unknown',
    AUDIO_PLAY: selectedCallDetails.recordingUrl || 'No Recording',
  };
};

export function CallDetailsDialog({ open, onClose, selectedCallDetails }: Props) {
  const { t } = useTranslate('translation');
  const theme = useTheme();

  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [getCallStreamRecording, { isLoading }] = useGetCallStreamRecordingMutation();

  useEffect(() => {
    if (selectedCallDetails?.id) {
      setRecordingUrl(selectedCallDetails.recordingUrl);
      // getCallStreamRecording({ id: selectedCallDetails.id })
      //   .unwrap()
      //   .then((blobUrl) => {
      //     if (typeof blobUrl === 'string') {
      //       setRecordingUrl(blobUrl);
      //     } else {
      //       setRecordingUrl(null);
      //     }
      //   })
      //   .catch((error) => {
      //     setRecordingUrl(null);
      //   });
    }

    return () => {
      setRecordingUrl(null);
    };
  }, [selectedCallDetails]);

  const callDetails = updateCallDetails(selectedCallDetails);

  if (!callDetails) return null;

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={onClose} sx={{ p: 3 }}>
      <Box sx={{ p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6" gutterBottom>
            {t('Call Details')}
          </Typography>
          <IconButton aria-label="search" onClick={onClose}>
            <Iconify
              icon="eva:close-fill"
              width={24}
              sx={{
                color: theme.vars.palette.common.black,
                ...theme.applyStyles('dark', {
                  color: theme.vars.palette.common.white,
                }),
              }}
            />
          </IconButton>
        </Box>
        <TableContainer component={Paper}>
          <Table>
            <TableBody>
              {Object.entries(callDetails).map(([key, value]) => (
                <TableRow key={key}>
                  <TableCell sx={{ fontWeight: 'bold', width: '40%' }}>{t(key)}</TableCell>
                  <TableCell>
                    {key === 'AUDIO_PLAY' ? (
                      isLoading ? (
                        <Typography>{t('Loading...')}</Typography>
                      ) : recordingUrl ? (
                        <audio controls>
                          <source src={recordingUrl} type="audio/wav" />
                          Your browser does not support the audio element.
                        </audio>
                      ) : (
                        t('No Recording')
                      )
                    ) : (
                      (value as string)
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>
    </Dialog>
  );
}
