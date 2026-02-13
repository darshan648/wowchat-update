import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';
import { PasswordIcon } from 'src/assets/icons';

import { Form } from 'src/components/hook-form';

import { FormHead } from 'src/auth/components/form-head';
import { FormReturnLink } from 'src/auth/components/form-return-link';

import { AuthLoader } from '../../shared';
import { useResetPassword } from './hooks/use-reset-password';
import { ResetPasswordForm } from './components/ResetPasswordForm';

/**
 * Reset password view component
 * Allows users to request password reset via email
 */
export function ResetPasswordView() {
  const { t } = useTranslate('translation');
  const { methods, onSubmit, isLoading } = useResetPassword();

  return (
    <>
      {isLoading && <AuthLoader />}

      <FormHead
        icon={<PasswordIcon />}
        title={t('FORGOT_YOUR_PWD')}
        description={t('RESET_PAGE_DESC')}
      />

      <Form methods={methods} onSubmit={onSubmit}>
        <ResetPasswordForm isLoading={isLoading} />
      </Form>

      <FormReturnLink href={paths.auth.signIn} />
    </>
  );
}
