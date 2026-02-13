import { useEffect } from 'react';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

/**
 * Custom hook to handle reset password API errors
 * Displays appropriate error messages based on error type
 */
export function useResetErrorHandler(error: any) {
  const { t } = useTranslate('translation');

  useEffect(() => {
    if (!error) return;

    const { data, status } = error;

    if (data?.message === 'User not found') {
      toast.error(t('USER_NOT_FOUND'));
    } else if (status) {
      toast.error(t('PLS_TRY_LATER'));
    }
  }, [error, t]);
}
