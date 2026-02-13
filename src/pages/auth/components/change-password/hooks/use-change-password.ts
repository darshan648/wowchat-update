import type { RootState } from 'src/redux/store';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';

import { toast } from 'src/components/snackbar';

import { usePasswordSchema } from './use-password-schema';
import { useResetPasswordMutation } from '../../../slice/authApi';

import type { ChangePasswordFormData, UseChangePasswordReturn } from '../types';

interface UseChangePasswordProps {
  onSuccess?: () => void;
}

/**
 * Main custom hook for change password functionality
 * Handles form state, validation, and API calls
 */
export function useChangePassword({ onSuccess }: UseChangePasswordProps): UseChangePasswordReturn {
  const { t } = useTranslate('translation');
  const loginApiData = useAppSelector((state: RootState) => state.auth.loginApiData);
  const schema = usePasswordSchema();
  const [changePassword] = useResetPasswordMutation();

  const methods = useForm<ChangePasswordFormData>({
    mode: 'all',
    resolver: zodResolver(schema),
    defaultValues: {
      newPassword: '',
      confirmPassword: '',
    },
  });

  const { handleSubmit, reset } = methods;

  const onSubmit = handleSubmit(async (data: ChangePasswordFormData) => {
    try {
      const userId = loginApiData && 'id' in loginApiData ? loginApiData.id : '';
      await changePassword({
        user_id: userId,
        newPassword: data.newPassword,
      }).unwrap();

      toast.success(t('PASSWORD_CHANGED_SUCCESSFULLY'));
      reset();

      if (onSuccess) {
        onSuccess();
      }
    } catch {
      toast.error(t('PASSWORD_UPDATION_FAILED'));
    }
  });

  return {
    methods,
    onSubmit,
    reset,
  };
}
