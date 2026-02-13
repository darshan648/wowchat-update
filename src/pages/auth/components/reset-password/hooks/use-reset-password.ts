import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { paths } from 'src/routes/paths';
import { useRouter, usePathname } from 'src/routes/hooks';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { useApiRequest } from 'src/hook/useApiRequest';

import { toast } from 'src/components/snackbar';

import { useVerifyEmailMutation } from '../../../slice/authApi';
import { useResetErrorHandler } from './use-reset-error-handler';

import type { ResetPasswordFormData, UseResetPasswordReturn } from '../types';

/**
 * Main custom hook for reset password functionality
 * Handles form state, validation, API calls, and navigation
 */
export function useResetPassword(): UseResetPasswordReturn {
  const { t } = useTranslate('translation');
  const verifyEmailApi = useApiRequest(useVerifyEmailMutation);
  const pathname = usePathname();
  const router = useRouter();

  // Handle API errors
  useResetErrorHandler(verifyEmailApi.error);

  const fldList = [{ name: 'email', required: true }];
  const ResetPasswordSchema = validationSchema(fldList, t);

  const defaultValues: ResetPasswordFormData = {
    email: '',
  };

  const methods = useForm<ResetPasswordFormData>({
    resolver: zodResolver(ResetPasswordSchema),
    defaultValues,
  });

  const { handleSubmit } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      const response = await verifyEmailApi
        .trigger({ email: data.email, isResetPwd: true })
        .unwrap();

      if (!response || (response && !response.success)) return;

      const SUCCESS_MESSAGES = ['Code sent successfully', 'Verification code sent successfully'];

      if (SUCCESS_MESSAGES.includes(response.message)) {
        toast.success(t('CODE_SENT_SUCCESS_MSG'));

        const createRedirectPath = (currentPath: string) => {
          const queryString = new URLSearchParams({ returnTo: pathname }).toString();
          return `${currentPath}?${queryString}`;
        };

        const redirectPath = createRedirectPath(paths.auth.updatePassword);
        router.replace(redirectPath);
      }
    } catch (error) {
      console.error(error);
    }
  });

  return {
    methods,
    onSubmit,
    isLoading: verifyEmailApi.isLoading,
  };
}
