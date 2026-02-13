import { Box, Button, Dialog } from '@mui/material';

import { useTranslate } from 'src/locales';

import QRCodeDisplay from './qrcode-display';

const LineChannelDialog = ({ open, onClose, selectedLineChannel }: any) => {
  const { t } = useTranslate('translation');

  return (
    <Dialog
      fullWidth
      maxWidth="sm"
      open={open}
      onClose={() => {
        onClose();
      }}
      sx={{
        '& .MuiPaper-rounded': {
          p: 0.5,
          boxShadow: '0px 0px 30px rgba(255, 255, 255, 0.1)',
        },
      }}
    >
      <QRCodeDisplay
        qrUrl={
          selectedLineChannel?.config?.settings?.botInfo?.inviteLink ||
          selectedLineChannel?.LineConfig?.[0]?.configs?.inviteLink
        }
        isDialog
      />

      <Box sx={{ display: 'flex', justifyContent: 'end', m: 2 }}>
        <Button variant="contained" color="inherit" onClick={onClose}>
          {t('CANCEL')}
        </Button>
      </Box>
    </Dialog>
  );
};

export default LineChannelDialog;
