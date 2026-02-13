import { useEffect } from 'react';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

// ----------------------------------------------------------------------

type UpdatePasswordError = {
  data?: {
    message?: string;
  };
};

export const useUpdatePasswordErrorHandler = (error: UpdatePasswordError | undefined) => {
  const { t } = useTranslate('translation');

  useEffect(() => {
    if (!error) return;

    const { data } = error;

    if (data?.message) {
      switch (data.message) {
        case 'Invalid Verification Code':
          toast.error(t('INVALID_VERIFY_CODE'));
          break;
        case 'Verification Code already Expired':
          toast.error(t('VERIFICATION_CODE_EXPIRED'));
          break;
        default:
          toast.error(t('SOMETHING_WENT_WRONG'));
      }
    } else {
      toast.error(t('SOMETHING_WENT_WRONG'));
    }
  }, [error, t]);
};
