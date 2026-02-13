import Button from '@mui/material/Button';

import { useTranslate } from 'src/locales';

import { RightDrawer } from 'src/components/right-drawer/RightDrawer';

import type { ConfirmDialogProps } from './types';

// ----------------------------------------------------------------------

export function ConfirmDialog({
  open,
  title,
  action,
  content,
  onClose,
  ...other
}: ConfirmDialogProps) {
  const { t } = useTranslate('translation');

  return (
    <RightDrawer
      open={open}
      onClose={onClose}
      title={title}
      ariaLabelledby="confirm-drawer-title"
      actions={
        <>
          {action}
          <Button variant="outlined" color="inherit" onClick={onClose}>
            {t('CANCEL')}
          </Button>
        </>
      }
      {...other}
    >
      {content && <div style={{ font: 'inherit' }}>{content}</div>}
    </RightDrawer>
  );
}
