import { useState, useEffect } from 'react';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';

import { paths } from 'src/routes/paths';
import { useRouter, usePathname } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useApiRequest } from 'src/hook/useApiRequest';
import { useWebSocket } from 'src/contexts/websocket-context';

import { toast } from 'src/components/snackbar';

import { useRegisterUserMutation } from '../../../slice/authApi';

// ----------------------------------------------------------------------

export const useSignUp = () => {
  const { t } = useTranslate('translation');
  const router = useRouter();
  const pathname = usePathname();
  const { executeRecaptcha } = useGoogleReCaptcha();
  const { subscribe, status, ws } = useWebSocket();

  const [isProvisioning, setIsProvisioning] = useState(false);
  const [expectedTenantId, setExpectedTenantId] = useState<string | null>(null);

  const registerUserApi =
    useApiRequest<ReturnType<typeof useRegisterUserMutation>>(useRegisterUserMutation);

  const onSubmitHandler = async (data: any) => {
    if (!executeRecaptcha) return;

    const token = await executeRecaptcha('signup');

    if (!token) {
      console.warn('Captcha verification failed. Please try again.');
    }

    try {
      await registerUserApi.trigger({ ...data, captchaToken: token }).unwrap();
    } catch (error) {
      console.error('Error (Sign-up) => ', error);
    }
  };

  // Success Handling (API Response)
  useEffect(() => {
    if (!registerUserApi.data) return;

    const { success, message, data } = registerUserApi.data;

    if (success) {
      if (
        message === 'Account creation initiated. You will be notified once ready.' ||
        message === 'Registration successful'
      ) {
        const tenantId = data?.tenantId;

        if (tenantId) {
          // ✅ Explicitly connect to public namespace for provisioning event
          if (status === 'disconnected') {
            console.log('🔌 Connecting to public WebSocket for provisioning...');
            ws.connectPublic?.();
          }

          setExpectedTenantId(tenantId);
          setIsProvisioning(true);
        } else {
          // Fallback if no tenantId (shouldn't happen ideally)
          toast.success(message);
          const createRedirectPath = (currentPath: string) => {
            const queryString = new URLSearchParams({ returnTo: paths.auth.signIn }).toString();
            return `${currentPath}?${queryString}`;
          };
          router.replace(createRedirectPath(paths.auth.verify));
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registerUserApi.data]);

  // WebSocket Listener for Tenant Provisioning
  useEffect(() => {
    if (!isProvisioning || !expectedTenantId) {
      return undefined;
    }

    const unsubscribe = subscribe('TENANT_PROVISIONED', (payload: any) => {
      console.log('🚀 ~ useSignUp ~ payload:', payload);
      if (payload?.tenantId === expectedTenantId) {
        setIsProvisioning(false);
        setExpectedTenantId(null);

        toast.success(payload.message || t('ACCOUNT_CREATION_SUCCESSFUL'));

        const queryString = new URLSearchParams({
          returnTo: paths.auth.signIn,
        }).toString();

        const redirectPath = `${paths.auth.verify}?${queryString}`;
        router.replace(redirectPath);
      }
    });

    return () => {
      unsubscribe();
    };
  }, [isProvisioning, expectedTenantId, subscribe, pathname, router, t]);

  // Error Handling
  useEffect(() => {
    if (!registerUserApi.error) return;
    const { data, status: apiStatus } = registerUserApi.error;

    router.replace(paths.auth.signUp);

    if (data?.message === 'Username already exists') {
      toast.error(t('USERNAME_ALREADY_EXISTS'));
    } else if (apiStatus === 'FETCH_ERROR') {
      toast.error(t('PLS_TRY_LATER'));
    } else if (apiStatus === 'Plan not found') {
      toast.error(t('PLAN_NOT_FOUND'));
    } else {
      toast.error(t('SOMETHING_WENT_WRONG'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [registerUserApi.error]);

  return {
    t,
    onSubmitHandler,
    isLoading: registerUserApi.isLoading || isProvisioning,
  };
};
