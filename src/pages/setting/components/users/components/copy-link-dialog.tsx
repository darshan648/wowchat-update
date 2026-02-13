import type { DialogProps } from '@mui/material';

import { toast } from 'sonner';

import { Box, Card, Button, Dialog, Typography, DialogTitle } from '@mui/material';

import { useTranslate } from 'src/locales';
import { truncateText } from 'src/pages/chat/utils/text-formatting';

interface AutoLoginDialogProps extends DialogProps {
  open: boolean;
  onClose: () => void;
  autologinLink: string;
}

export default function AutoLoginDialog({
  open,
  onClose,
  autologinLink,
  ...dialogProps
}: AutoLoginDialogProps) {
  const { t } = useTranslate('translation');

  const copyText = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  const handleCopy = async () => {
    await copyText(autologinLink);
    toast.success(t('AUTOLOGIN_LINK_COPIED_SUCCESS'));
    onClose();
  };

  return (
    <Dialog fullWidth maxWidth="sm" open={open} onClose={onClose} {...dialogProps} sx={{ p: 0.5 }}>
      <Box
        sx={{
          pb: 2,
          px: 3,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <DialogTitle>{t('COPY_AUTOLOGIN_LINK')}</DialogTitle>

        <Card
          sx={{
            px: 3,
            py: 2,
            width: '100%',
            display: 'flex',
            gap: 2,
            alignItems: 'center',
            justifyContent: 'space-between',
            wordBreak: 'break-all',
          }}
        >
          <Typography variant="body2" sx={{ flexGrow: 1, color: 'text.disabled' }}>
            {truncateText(autologinLink, 55)}
          </Typography>
          <Button size="small" variant="outlined" onClick={handleCopy}>
            {t('COPY')}
          </Button>
        </Card>

        <Typography variant="body2" sx={{ flexGrow: 1, color: 'error.main', py: 2, px: 2 }}>
          {t('AUTOLOGIN_NOTE')}
        </Typography>
      </Box>
    </Dialog>
  );
}
