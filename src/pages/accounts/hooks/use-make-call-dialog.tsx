import type { IAccount } from 'src/pages/accounts/accounts.types';

import React, { useState } from 'react';
import { useBoolean } from 'minimal-shared/hooks';

import { Button, Typography } from '@mui/material';

import { useCallContext } from 'src/pages/chat/channel/call/hooks/use-call-context';

import { ConfirmDialog } from 'src/components/custom-dialog';

export function useMakeCallDialog(t: (key: string) => string) {
  const makeCallDialog = useBoolean(false);
  const { makeCall, registered, handleCallUserDetails } = useCallContext();

  const [selected, setSelected] = useState<IAccount | null>(null);

  const openForUser = (user: IAccount | null) => {
    if (!user?.phone) return;
    setSelected(user);
    makeCallDialog.onTrue();
  };

  const close = () => {
    makeCallDialog.onFalse();
    setSelected(null);
  };

  const dialog = (
    <ConfirmDialog
      open={makeCallDialog.value}
      onClose={close}
      title={t('MAKE_CALL')}
      content={
        <>
          <Typography variant="body1" sx={{ mb: 2 }}>
            {t('DO_YOU_WANT_TO_CALL')} <strong>{selected?.phone}</strong>?
          </Typography>
          {!registered && (
            <Typography variant="body2" color="error" sx={{ mt: 1 }}>
              {t('PBX_NOT_REGISTERED_ERROR')}
            </Typography>
          )}
        </>
      }
      action={
        <Button
          variant="contained"
          color="primary"
          onClick={() => {
            if (selected?.phone) {
              makeCall(selected.phone.replace('+', ''));
              handleCallUserDetails(selected);
            }
            close();
          }}
          disabled={!registered}
        >
          {t('CALL')}
        </Button>
      }
    />
  );

  return { openForUser, dialog };
}
