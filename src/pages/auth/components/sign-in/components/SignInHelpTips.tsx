import { useState } from 'react';

import { Box, Fade, Alert, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

/**
 * Help tips alert component for sign-in page
 * Self-contained with dismiss functionality
 */
export function SignInHelpTips() {
  const { t } = useTranslate('translation');
  const [showHelpTips, setShowHelpTips] = useState(true);

  if (!showHelpTips) return null;

  return (
    <Fade in={showHelpTips}>
      <Box sx={{ mb: 3 }}>
        <Alert
          severity="info"
          onClose={() => setShowHelpTips(false)}
          sx={{
            borderRadius: 2,
            '& .MuiAlert-message': {
              fontSize: '0.875rem',
            },
          }}
        >
          <Typography variant="body2" fontWeight={600} gutterBottom>
            💡 {t('SIGN_IN_TIPS')}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            • {t('USE_REGISTERED_EMAIL')}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            • {t('CHECK_CAPS_LOCK')}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            • {t('FORGOT_PASSWORD_HELP')}
          </Typography>
        </Alert>
      </Box>
    </Fade>
  );
}
