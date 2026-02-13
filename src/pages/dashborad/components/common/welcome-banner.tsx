import { useState } from 'react';

import { Alert, Button, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

export default function WelcomeBanner() {
  const { t } = useTranslate('translation');
  const [showWelcome, setShowWelcome] = useState(!localStorage.getItem('welcomeSeen'));

  const handleCloseWelcome = () => {
    setShowWelcome(false);
    localStorage.setItem('welcomeSeen', 'true');
  };

  if (!showWelcome) return null;

  return (
    <Alert
      severity="info"
      sx={{ mb: 3 }}
      onClose={handleCloseWelcome}
      action={
        <Button color="inherit" size="small" onClick={handleCloseWelcome}>
          {t('GOT_IT')}
        </Button>
      }
    >
      <Typography variant="subtitle1" gutterBottom>
        {t('WELCOME_TO_DASHBOARD')} 👋
      </Typography>
      <Typography variant="body2">{t('DASHBOARD_INTRO')}</Typography>
    </Alert>
  );
}
