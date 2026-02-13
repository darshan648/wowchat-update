import type { RootState } from 'src/redux/store';

import { useParams } from 'react-router';
import { useState, useEffect } from 'react';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';

import { toast } from 'src/components/snackbar';

import { useAuthContext } from 'src/auth/hooks';
import { setSession } from 'src/auth/context/jwt';

import { useLogoutHandler } from './use-logout-handler';
import { useLoginErrorHandler } from './use-login-error-handler';
import { useLogoutUserMutation, useAutoLoginUserMutation } from '../../../slice/authApi';

import type { UseAutoLoginReturn } from '../types';

/**
 * Main custom hook orchestrating the auto-login flow
 * Handles:
 * - Recaptcha verification
 * - URL params validation
 * - Current session logout if needed
 * - Auto-login with impersonation token
 * - Navigation and error handling
 */
export function useAutoLogin(): UseAutoLoginReturn {
  const { token, email } = useParams<{ token?: string; email?: string }>();
  const [autoLoginUser, { isLoading: isAutoLoginLoading }] = useAutoLoginUserMutation();
  const [logoutUser, { data: logoutApiResp }] = useLogoutUserMutation();
  const { executeRecaptcha } = useGoogleReCaptcha();

  const router = useRouter();
  const { t } = useTranslate('translation');
  const { loginApiData } = useAppSelector((state: RootState) => state.auth);
  const { checkUserSession } = useAuthContext();

  // Custom hooks for error handling and logout
  const { handleLoginError } = useLoginErrorHandler();
  useLogoutHandler(logoutApiResp);

  // State management
  const [isRecaptchaReady, setRecaptchaReady] = useState(false);
  const [canAttemptLogin, setCanAttemptLogin] = useState(false);
  const [isLoaderLogin, setIsLoaderLogin] = useState(false);

  // Wait for recaptcha to be ready
  useEffect(() => {
    if (executeRecaptcha) {
      setRecaptchaReady(true);
    }
  }, [executeRecaptcha]);

  // Main auto-login flow
  useEffect(() => {
    const loginWithToken = async () => {
      try {
        // Validate required parameters
        if (!token || !email || !executeRecaptcha) {
          router.replace(paths.auth.signIn);
          return;
        }

        // Logout current session if user is already logged in
        if (
          loginApiData &&
          loginApiData.email &&
          'token' in loginApiData &&
          typeof loginApiData.token === 'string'
        ) {
          await logoutUser({ email: loginApiData?.email }).unwrap();
        }

        // Execute recaptcha verification
        const captchaToken = await executeRecaptcha('login');

        if (!captchaToken) {
          toast.error(t('CAPTCHA_VERIFICATION_FAILED'));
          router.replace(paths.auth.signIn);
          return;
        }

        // Perform auto-login
        const response = await autoLoginUser({
          email,
          imPersonateToken: token,
          captchaToken,
        }).unwrap();

        if (response.success) {
          const accessToken = response?.data?.user?.token;

          if (!accessToken) {
            throw new Error('Access token missing from response.');
          }

          // Set session and check user session
          setSession(accessToken);
          if (checkUserSession) {
            await checkUserSession();
          }

          // Navigate to dashboard
          router.replace(paths.dashboard.root);
        } else {
          console.error('Auto-login failed:', response.message || 'Unknown error');
          router.replace(paths.auth.signIn);
        }

        setIsLoaderLogin(false);
      } catch (error: any) {
        handleLoginError(error);
        setIsLoaderLogin(false);
      }
    };

    // Only attempt login once when all conditions are met
    if (token && email && isRecaptchaReady && !canAttemptLogin) {
      setCanAttemptLogin(true);
      setIsLoaderLogin(true);
      loginWithToken();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, email, isRecaptchaReady]);

  return {
    isLoading: isAutoLoginLoading || isLoaderLogin,
    isRecaptchaReady,
  };
}
