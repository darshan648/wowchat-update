import { useEffect } from 'react';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

// ----------------------------------------------------------------------

type VerifyError = {
  data?: {
    success: boolean;
    message: string;
  };
};

export const useVerifyErrorHandler = (error: VerifyError | undefined, setValue: any) => {
  const { t } = useTranslate('translation');

  useEffect(() => {
    if (!error) return;

    const { data } = error;

    if (data && !data.success && data.message === 'Invalid Verification Code') {
      toast.error(t('INVALID_VERIFY_CODE'));
      setValue('code', '');
    } else {
      toast.error(t('SOMETHING_WENT_WRONG'));
    }
  }, [error, t, setValue]);
};
