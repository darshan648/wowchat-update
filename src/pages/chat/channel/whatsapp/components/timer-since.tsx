import { useState, useEffect } from 'react';

import { Box, Typography } from '@mui/material';

import { Iconify } from 'src/components/iconify';

interface TimerSinceProps {
  recipients: any;
}

export const TimerSince: React.FC<TimerSinceProps> = ({ recipients }) => {
  const [timeLeft, setTimeLeft] = useState('');
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    if (!recipients || !recipients?.lastMessage || recipients?.lastMessage?.isPrivate || !recipients?.lastMessage?.createdAt) return;

    const inputTime = new Date(recipients?.lastMessage?.createdAt);
    const targetTime = new Date(inputTime.getTime() + 24 * 60 * 60 * 1000); // 24hr later

    const updateCountdown = () => {
      const now = new Date();
      const diff = targetTime.getTime() - now.getTime();

      if (diff <= 0) {
        setExpired(true);
        setTimeLeft('00:00:00');
        return;
      }

      const totalSeconds = Math.floor(diff / 1000);
      const hh = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
      const mm = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
      const ss = String(totalSeconds % 60).padStart(2, '0');
      setTimeLeft(`${hh}:${mm}:${ss}`);
      setExpired(false);
    };

    updateCountdown(); // initial call
    const interval = setInterval(updateCountdown, 1000);

    // eslint-disable-next-line consistent-return
    return () => clearInterval(interval);
  }, [recipients]);

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mx: 1 }}>
      <Iconify
        icon="mdi-stopwatch-outline"
        width={18}
        sx={{ color: expired ? 'red' : 'inherit' }}
      />

      {expired ? (
        <Typography variant="body2" sx={{ color: 'red' }}>
          Time Expired
        </Typography>
      ) : (
        <Typography variant="body2">{timeLeft}</Typography>
      )}
    </Box>
  );
};
