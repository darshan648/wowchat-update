import { paths } from 'src/routes/paths';

import { EmailInboxIcon } from 'src/assets/icons';

import { FormHead } from 'src/auth/components/form-head';
import { FormResendCode } from 'src/auth/components/form-resend-code';
import { FormReturnLink } from 'src/auth/components/form-return-link';

import { AuthLoader } from '../../shared';
import { VerifyForm } from './components/VerifyForm';
import { useVerifyFields } from './hooks/useVerifyFields';

export function VerifyView() {
  const {
    t,
    methods,
    onSubmit,
    errors,
    countdown,
    handleResendCode,
    firstNameValue,
    lastNameValue,
    codeValue,
    isLoading,
  } = useVerifyFields();

  return (
    <>
      {isLoading && <AuthLoader />}
      <FormHead
        icon={<EmailInboxIcon />}
        title={t('PLEASE_CHECK_YOUR_EMAIL')}
        description={t('EMAILED_6_DIGIT_CONFIRMATION_CODE')}
      />

      <VerifyForm
        t={t}
        methods={methods}
        onSubmit={onSubmit}
        isLoading={isLoading}
        errors={errors}
        firstNameValue={firstNameValue}
        lastNameValue={lastNameValue}
        codeValue={codeValue}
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
