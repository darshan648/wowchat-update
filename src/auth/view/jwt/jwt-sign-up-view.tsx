import { z as zod } from 'zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useBoolean } from 'minimal-shared/hooks';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Link from '@mui/material/Link';
import { Button } from '@mui/material';
import Alert from '@mui/material/Alert';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import { signUp } from '../../context/jwt';
import { useAuthContext } from '../../hooks';
import { getErrorMessage } from '../../utils';
import { FormHead } from '../../components/form-head';
import { SignUpTerms } from '../../components/sign-up-terms';

export function JwtSignUpView() {
  const router = useRouter();

  const showPassword = useBoolean();

  const { checkUserSession } = useAuthContext();

  const { t } = useTranslate('translation');

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  type SignUpSchemaType = zod.infer<typeof SignUpSchema>;

  const SignUpSchema = zod.object({
    firstName: zod.string().min(1, { message: `${t('FIRST_NAME')} ${t('IS_REQUIRED')}` }),
    lastName: zod.string().min(1, { message: `${t('LAST_NAME')} ${t('IS_REQUIRED')}` }),
    email: zod
      .string()
      .min(1, { message: `${t('EMAIL')} ${t('IS_REQUIRED')}` })
      .email({ message: t('VALID_EMAIL') }),
    password: zod
      .string()
      .min(1, { message: `${t('PASSWORD')} ${t('IS_REQUIRED')}` })
      .min(6, { message: `${t('PASSWORD')} ${t('MUST_AT_LEAST_6_CHAR')}` }),
    organization: zod.string().min(3, { message: `${t('ORG_NAME')} ${t('IS_REQUIRED')}` }),
  });

  const defaultValues: SignUpSchemaType = {
    firstName: 'Hello',
    lastName: 'Friend',
    email: 'hello@gmail.com',
    password: '@2Minimal',
    organization: 'Test',
  };

  const methods = useForm<SignUpSchemaType>({
    resolver: zodResolver(SignUpSchema),
    defaultValues,
  });

  const { handleSubmit } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      await signUp({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
      });
      await checkUserSession?.();

      router.refresh();
    } catch (error) {
      console.error(error);
      const feedbackMessage = getErrorMessage(error);
      setErrorMessage(feedbackMessage);
    }
  });

  const renderForm = () => (
    <Box sx={{ gap: 3, display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{ display: 'flex', gap: { xs: 3, sm: 2 }, flexDirection: { xs: 'column', sm: 'row' } }}
      >
        <Field.Text
          name="firstName"
          label={t('FIRST_NAME')}
          slotProps={{ inputLabel: { shrink: true } }}
        />
        <Field.Text
          name="lastName"
          label={t('LAST_NAME')}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Box>

      <Field.Text
        name="email"
        label={t('EMAIL_ADDRESS')}
        slotProps={{ inputLabel: { shrink: true } }}
      />

      <Field.Text
        name="password"
        label={t('PASSWORD')}
        placeholder={t('6_CHAR')}
        type={showPassword.value ? 'text' : 'password'}
        slotProps={{
          inputLabel: { shrink: true },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                <IconButton onClick={showPassword.onToggle} edge="end">
                  <Iconify icon={showPassword.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'} />
                </IconButton>
              </InputAdornment>
            ),
          },
        }}
      />

      <Field.Text
        name="organization"
        label={t('ORG_NAME')}
        slotProps={{ inputLabel: { shrink: true } }}
      />

      <Button color="inherit" size="large" type="submit" variant="contained">
        {t('CREATE_ACC')}
      </Button>
    </Box>
  );

  return (
    <>
      <FormHead
        title={t('GET_STARTED_ABSOLUTELY_FREE')}
        description={
          <>
            {`${t('ALREADY_HAVE_ACC')} `}
            <Link component={RouterLink} href={paths.auth.signIn} variant="subtitle2">
              {t('GET_STARTED')}
            </Link>
          </>
        }
        sx={{ textAlign: { xs: 'center', md: 'left' } }}
      />

      {!!errorMessage && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMessage}
        </Alert>
      )}

      <Form methods={methods} onSubmit={onSubmit}>
        {renderForm()}
      </Form>

      <SignUpTerms />
    </>
  );
}
