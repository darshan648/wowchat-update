import { z as zod } from 'zod';
import { useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useCountdownSeconds } from 'minimal-shared/hooks';

import { Box, Button } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { EmailInboxIcon } from 'src/assets/icons';

import { Form, Field } from 'src/components/hook-form';

import { FormHead } from 'src/auth/components/form-head';
import { FormResendCode } from 'src/auth/components/form-resend-code';
import { FormReturnLink } from 'src/auth/components/form-return-link';
import { confirmSignUp, resendSignUpCode } from 'src/auth/context/jwt';

export function JwtVerifyView() {
  const router = useRouter();

  const countdown = useCountdownSeconds(5);

  const { t } = useTranslate('translation');

  type VerifySchemaType = zod.infer<typeof VerifySchema>;

  const VerifySchema = zod.object({
    code: zod
      .string()
      .min(1, { message: `${t('CODE')} ${t('IS_REQUIRED')}` })
      .min(6, { message: `${t('CODE')} ${t('MUST_AT_LEAST_6_CHAR')}` }),
  });

  const defaultValues: VerifySchemaType = {
    code: '',
  };

  const methods = useForm<VerifySchemaType>({
    resolver: zodResolver(VerifySchema),
    defaultValues,
  });

  const { handleSubmit } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      await confirmSignUp({ confirmationCode: data.code });
      router.push(paths.auth.signIn);
    } catch (error) {
      console.error(error);
    }
  });

  const handleResendCode = useCallback(async () => {
    if (!countdown.isCounting) {
      try {
        countdown.reset();
        countdown.start();

        await resendSignUpCode?.({ username: '' });
      } catch (error) {
        console.error(error);
      }
    }
  }, [countdown]);

  const renderForm = () => (
    <Box sx={{ gap: 3, display: 'flex', flexDirection: 'column' }}>
      {/* <Field.Text
        name="email"
        label="Email address"
        placeholder="example@gmail.com"
        slotProps={{ inputLabel: { shrink: true } }}
        disabled
      /> */}

      <Field.Code name="code" />

      <Button fullWidth size="large" type="submit" variant="contained">
        {t('VERIFY')}
      </Button>
    </Box>
  );

  return (
    <>
      <FormHead
        icon={<EmailInboxIcon />}
        title={t('PLEASE_CHECK_YOUR_EMAIL')}
        description={`${t('EMAILED_6_DIGIT_CONFIRMATION_CODE')} \n${t('ENTER_CODE_TO_VERIFY_EMAIL')}`}
      />

      <Form methods={methods} onSubmit={onSubmit}>
        {renderForm()}
      </Form>

      <FormResendCode
        onResendCode={handleResendCode}
        value={countdown.value}
        disabled={countdown.isCounting}
      />

      <FormReturnLink href={paths.auth.signIn} />
    </>
  );
}
