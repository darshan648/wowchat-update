import { useEffect } from 'react';

import { paths } from 'src/routes/paths';
import { useRouter, usePathname } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

/**
 * Custom hook to handle sign-in API errors
 * Displays appropriate error messages and handles navigation
 */
export function useSignInError(error: any) {
  const { t } = useTranslate('translation');
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!error) return;

    if ('data' in error) {
      const { success, message } = error.data || {};

      const EMAIL_NOT_VERIFIED_MESSAGES = [
        'Email Not Verified',
        'Email Not Verified, Please Verify OTP',
      ];

      if (error?.originalStatus === 401) {
        toast.error(t('TEANT_USER_NOT_ACTIVE'));
      } else if (!success && EMAIL_NOT_VERIFIED_MESSAGES.includes(message)) {
        toast.error(t('EMAIL_NOT_VERIFIED'));
        const queryString = new URLSearchParams({ returnTo: pathname }).toString();
        const redirectPath = `${paths.auth.verify}?${queryString}`;
        router.replace(redirectPath);
      } else if (!success && message === 'Invalid credentials') {
        toast.error(t('INVALID_CREDS'));
      } else if (error.data === 'Tenant Access denied') {
        toast.error(t('TENANT_ACCESS_DENIED'));
      } else if (message === 'User not found') {
        toast.error(t('PLS_REGISTER_FIRST'));
      } else if (message === 'Tenant is not ACTIVE' || message === 'User is not ACTIVE') {
        toast.error(t('TEANT_USER_NOT_ACTIVE'));
      } else {
        toast.error(t('SOMETHING_WENT_WRONG'));
      }
    } else {
      toast.error(t('PLS_TRY_LATER'));
    }
  }, [error, router, t, pathname]);
}
