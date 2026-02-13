import { paths } from 'src/routes/paths';

import { SentIcon } from 'src/assets/icons';

import { FormHead } from 'src/auth/components/form-head';
import { FormResendCode } from 'src/auth/components/form-resend-code';
import { FormReturnLink } from 'src/auth/components/form-return-link';

import { AuthLoader } from '../../shared';
import { UpdatePasswordForm } from './components/UpdatePasswordForm';
import { useUpdatePasswordFields } from './hooks/useUpdatePasswordFields';

export function UpdatePasswordView() {
  const {
    t,
    methods,
    onSubmit,
    showPassword,
    confirmPasswordVal,
    countdown,
    handleResendCode,
    isLoading,
  } = useUpdatePasswordFields();

  return (
    <>
      {isLoading && <AuthLoader />}
      <FormHead
        icon={<SentIcon />}
        title={t('REQ_SENT_SUCCESS_MSG')}
        description={t('SENT_MAIL_DESC')}
      />

      <UpdatePasswordForm
        t={t}
        methods={methods}
        onSubmit={onSubmit}
        isLoading={isLoading}
        showPassword={showPassword}
        confirmPasswordVal={confirmPasswordVal}
      />

      <FormResendCode
        onResendCode={handleResendCode}
        value={countdown.value}
        disabled={countdown.isCounting}
      />

      <FormReturnLink href={paths.auth.signIn} />
    </>
  );
}
