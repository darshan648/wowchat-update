import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';

import validationSchema from 'src/utils/validationSchema';
import { encryptData, decryptData } from 'src/utils/encryption';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

import { useAuthContext } from 'src/auth/hooks';
import { setSession } from 'src/auth/context/jwt';

import { useLoginUserMutation } from '../../../slice/authApi';
import { useLoginErrorHandler } from '../../auto-login/hooks/use-login-error-handler';

import type { SignInFormData, UseSignInReturn } from '../types';

// LocalStorage keys for Remember Me
const REMEMBER_ME_KEY = 'rememberMe';
const SAVED_EMAIL_KEY = 'savedEmail';
const SAVED_PASSWORD_KEY = 'savedPassword'; // Encrypted password

/**
 * Load saved credentials from localStorage
 * WARNING: Storing passwords client-side is a security risk, even when encrypted.
 * This implementation uses basic obfuscation, not cryptographic security.
 */
const getSavedCredentials = (): SignInFormData => {
  try {
    const rememberMe = localStorage.getItem(REMEMBER_ME_KEY) === 'true';
    const savedEmail = localStorage.getItem(SAVED_EMAIL_KEY) || '';
    const encryptedPassword = localStorage.getItem(SAVED_PASSWORD_KEY) || '';
    const savedPassword = rememberMe && encryptedPassword ? decryptData(encryptedPassword) : '';

    return {
      email: rememberMe ? savedEmail : '',
      password: rememberMe ? savedPassword : '',
      rememberMe,
    };
  } catch (error) {
    console.error('Error loading saved credentials:', error);
    return { email: '', password: '', rememberMe: false };
  }
};

/**
 * Main custom hook for sign-in functionality
 * Handles form state, validation, API calls, and session management
 */
export const useSignIn = (): UseSignInReturn => {
  const { t, currentLang } = useTranslate('translation');
  const { executeRecaptcha } = useGoogleReCaptcha();
  const { checkUserSession } = useAuthContext();
  const { handleLoginError } = useLoginErrorHandler();

  // Use the mutation hook directly instead of wrapping it
  const [loginUser, { isLoading }] = useLoginUserMutation();

  const fldList = [
    { name: 'email', required: true },
    { name: 'password', required: true },
    { name: 'rememberMe', required: false },
  ];

  const SignInSchema = validationSchema(fldList, t);

  const methods = useForm<SignInFormData>({
    resolver: zodResolver(SignInSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
  });

  const { handleSubmit, reset } = methods;

  // Load saved credentials on component mount
  useEffect(() => {
    const savedCredentials = getSavedCredentials();
    reset(savedCredentials);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onSubmit = handleSubmit(async (data) => {
    if (!executeRecaptcha) {
      toast.error(t('CAPTCHA_NOT_READY'));
      return;
    }

    try {
      const token = await executeRecaptcha('login');
      if (!token) {
        toast.error(t('CAPTCHA_VERIFICATION_FAILED'));
        return;
      }

      const loginApiResp = await loginUser({
        email: data.email,
        password: data.password,
        captchaToken: token,
      }).unwrap();

      const SUCCESS_MESSAGES = ['Request successful', 'Login successful'];

      if (loginApiResp.success && SUCCESS_MESSAGES.includes(loginApiResp.message)) {
        const accessToken = loginApiResp.data?.user?.token || loginApiResp.data?.token;
        if (!accessToken) throw new Error('Access token not found in response');

        // Handle Remember Me
        if (data.rememberMe) {
          localStorage.setItem(REMEMBER_ME_KEY, 'true');
          localStorage.setItem(SAVED_EMAIL_KEY, data.email);
          // Encrypt and save password (WARNING: Still a security risk)
          const encryptedPassword = encryptData(data.password);
          localStorage.setItem(SAVED_PASSWORD_KEY, encryptedPassword);
        } else {
          localStorage.removeItem(REMEMBER_ME_KEY);
          localStorage.removeItem(SAVED_EMAIL_KEY);
          localStorage.removeItem(SAVED_PASSWORD_KEY);
        }

        setSession(accessToken);

        if (checkUserSession) {
          await checkUserSession();
        }

        toast.success(t('LOGIN_SUCCESSFUL'));
      } else {
        toast.error(t('SOMETHING_WENT_WRONG'));
      }
    } catch (loginError: any) {
      console.error('Login error:', loginError);
      handleLoginError(loginError, { shouldRedirect: false });
    }
  });

  return {
    t,
    currentLang,
    methods,
    onSubmit,
    isLoading,
  };
};
