import { Box, Button, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  onRetry?: () => void;
  sx?: object;
};

export default function SectionError({ onRetry, sx }: Props) {
  const { t } = useTranslate('translation');

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        py: 5,
        bgcolor: 'background.neutral',
        borderRadius: 2,
        ...sx,
      }}
    >
      <Iconify
        icon="solar:danger-triangle-bold"
        width={48}
        sx={{ mb: 2, color: 'text.disabled' }}
      />

      <Typography variant="h6" sx={{ color: 'text.secondary', mb: 1 }}>
        {t('UNABLE_TO_LOAD_DATA')}
      </Typography>

      <Typography variant="body2" sx={{ color: 'text.secondary', mb: 3 }}>
        {t('SOMETHING_WENT_WRONG_TRY_AGAIN')}
      </Typography>

      {onRetry && (
        <Button
          size="small"
          variant="outlined"
          color="inherit"
          startIcon={<Iconify icon="solar:restart-bold" />}
          onClick={onRetry}
        >
          {t('RETRY')}
        </Button>
      )}
    </Box>
  );
}
