import type * as Zod from 'zod';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useEffect, useCallback } from 'react';
import { useBoolean, useCountdownSeconds } from 'minimal-shared/hooks';

import { paths } from 'src/routes/paths';
import { useRouter, usePathname } from 'src/routes/hooks';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useApiRequest } from 'src/hook/useApiRequest';
import { useResetPwdMutation, useVerifyEmailMutation } from 'src/pages/auth/slice/authApi';

import { toast } from 'src/components/snackbar';

import { useUpdatePasswordErrorHandler } from './use-update-password-error-handler';

import type { UpdatePasswordFormData } from '../types';

// ----------------------------------------------------------------------

const FIELD_LIST = [
  { name: 'code', required: true },
  { name: 'email', required: true },
  { name: 'password', required: true },
  { name: 'confirmPassword', required: true },
];

export const useUpdatePasswordFields = () => {
  const showPassword = useBoolean();
  const confirmPasswordVal = useBoolean();
  const { t } = useTranslate('translation');
  const countdown = useCountdownSeconds(25);
  const pathname = usePathname();
  const router = useRouter();

  const verifyEmailApi = useApiRequest(useVerifyEmailMutation);
  const resetPasswordApi = useApiRequest(useResetPwdMutation);

  const verifyEmailApiData = useAppSelector((state: any) => state.auth.verifyEmailApiData);

  const UpdatePasswordSchema = useMemo(() => {
    const baseSchema = validationSchema(FIELD_LIST, t) as Zod.ZodObject<{
      code: Zod.ZodString;
      email: Zod.ZodString;
      password: Zod.ZodString;
      confirmPassword: Zod.ZodString;
    }>;

    return baseSchema.refine(({ password, confirmPassword }) => password === confirmPassword, {
      message: t('PWD_DO_NOT_MATCH'),
      path: ['confirmPassword'],
    });
  }, [t]);

  const defaultValues: UpdatePasswordFormData = useMemo(
    () => ({
      code: '',
      email: '',
      password: '',
      confirmPassword: '',
    }),
    []
  );

  const methods = useForm<UpdatePasswordFormData>({
    resolver: zodResolver(UpdatePasswordSchema),
    defaultValues,
  });

  const { handleSubmit, setValue } = methods;

  const getVerifyEmailCode = useCallback(
    async (email: string) => {
      try {
        const response = await verifyEmailApi.trigger({ email }).unwrap();

        if (response.success && response.message) {
          toast.success(t('CODE_SENT_SUCCESS_MSG'));
        }
      } catch (error) {
        console.error('(getVerifyEmailCode) error :- ', error);
      }
    },
    [verifyEmailApi, t]
  );

  const handleResendCode = useCallback(async () => {
    if (!countdown.isCounting || countdown.value === 0) {
      countdown.reset();
      countdown.start();
      const emailVal = verifyEmailApiData?.email ?? '';
      getVerifyEmailCode(emailVal);
    }
  }, [countdown, verifyEmailApiData, getVerifyEmailCode]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      const { email, password, code } = data;

      const resetPasswordApiResp = await resetPasswordApi.trigger({
        email,
        password,
        code,
      });

      if (resetPasswordApiResp && resetPasswordApiResp.data) {
        const SUCCESS_MESSAGES = [
          'Reset Password Successfully',
          'Password reset successfully',
          'Password reset successful',
        ];

        if (SUCCESS_MESSAGES.includes(resetPasswordApiResp.data.message)) {
          toast.success(t('PASSWORD_RESET_SUCCESS_MSG'));

          const createRedirectPath = (currentPath: string) => {
            const queryString = new URLSearchParams({ returnTo: pathname }).toString();
            return `${currentPath}?${queryString}`;
          };

          const redirectPath = createRedirectPath(paths.auth.signIn);
          router.replace(redirectPath);
        }
      }
    } catch (error) {
      console.error(error);
    }
  });

  useEffect(() => {
    if (!verifyEmailApiData) return;

    setValue('email', verifyEmailApiData.email);
    countdown.start();
  }, [verifyEmailApiData, setValue, countdown]);

  useUpdatePasswordErrorHandler(resetPasswordApi.error);

  return {
    t,
    methods,
    onSubmit,
    showPassword,
    confirmPasswordVal,
    countdown,
    handleResendCode,
    isLoading: resetPasswordApi?.isLoading || verifyEmailApi?.isLoading,
  };
};
