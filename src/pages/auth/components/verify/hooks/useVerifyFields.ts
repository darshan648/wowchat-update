import type { RootState } from 'src/redux/store';

import { useForm } from 'react-hook-form';
import { useEffect, useCallback } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCountdownSeconds } from 'minimal-shared/hooks';

import { paths } from 'src/routes/paths';
import { useRouter, usePathname } from 'src/routes/hooks';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useApiRequest } from 'src/hook/useApiRequest';
import { useVerifyCodeMutation, useVerifyEmailMutation } from 'src/pages/auth/slice/authApi';

import { toast } from 'src/components/snackbar';

import { useVerifyErrorHandler } from './use-verify-error-handler';

// ----------------------------------------------------------------------

const FIELD_LIST = [
  { name: 'code', required: true },
  { name: 'email', required: true },
  { name: 'firstName', required: true },
  { name: 'lastName', required: true },
];

type VerifySchemaType = {
  code: string;
  email: string;
  firstName: string;
  lastName: string;
};

const defaultValues: VerifySchemaType = {
  code: '',
  email: '',
  firstName: '',
  lastName: '',
};

export const useVerifyFields = () => {
  const { registerApiData, loginApiData } = useAppSelector((state: RootState) => state.auth);
  const { t } = useTranslate('translation');
  const router = useRouter();
  const pathname = usePathname();
  const countdown = useCountdownSeconds(25);

  const verifyEmailApi = useApiRequest(useVerifyEmailMutation);
  const verifyCodeApi = useApiRequest(useVerifyCodeMutation);

  const VerifySchema = validationSchema(FIELD_LIST, t);

  const methods = useForm<VerifySchemaType>({
    resolver: zodResolver(VerifySchema),
    defaultValues,
  });

  const {
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = methods;

  const [firstNameValue, lastNameValue, codeValue] = watch(['firstName', 'lastName', 'code']);

  // Error Handler
  useVerifyErrorHandler(verifyCodeApi.error, setValue);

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
      const emailVal = loginApiData ? loginApiData.email : (registerApiData?.email ?? '');
      getVerifyEmailCode(emailVal);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [countdown]);

  const onSubmit = handleSubmit(async (data) => {
    const { email, code, firstName, lastName } = data;
    try {
      verifyCodeApi.trigger({ email, code, firstName, lastName }).unwrap();
    } catch (error) {
      console.error(error);
    }
  });

  // Pre-fill data
  useEffect(() => {
    const email = registerApiData?.email || loginApiData?.email;
    if (!email) return;

    setValue('email', email);
    setValue('firstName', registerApiData?.firstName || '');
    setValue('lastName', registerApiData?.lastName || '');

    getVerifyEmailCode(email);
    countdown.start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registerApiData, loginApiData]);

  // Handle Success Routing
  useEffect(() => {
    if (!verifyCodeApi.data) return;

    const { success, message } = verifyCodeApi.data;
    const VERIFIED_MESSAGES = [
      'Email verified successfully',
      'Email Verified Successfully',
      'Code verified successfully',
    ];

    if (
      success &&
      (VERIFIED_MESSAGES.includes(message) ||
        VERIFIED_MESSAGES.includes(verifyCodeApi.data?.data?.message))
    ) {
      toast.success(t('EMAIL_VERIFIED_SUCCESS_MSG'));

      const createRedirectPath = (currentPath: string) => {
        const queryString = new URLSearchParams({ returnTo: pathname }).toString();
        return `${currentPath}?${queryString}`;
      };

      const redirectPath = createRedirectPath(paths.auth.signIn);
      router.replace(redirectPath);
    } else {
      toast.error(t('SOMETHING_WENT_WRONG'));
    }
  }, [verifyCodeApi.data, t, pathname, router]);

  return {
    t,
    methods,
    onSubmit,
    errors,
    countdown,
    handleResendCode,
    firstNameValue,
    lastNameValue,
    codeValue,
    isLoading: verifyCodeApi?.isLoading,
  };
};
