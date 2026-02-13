import type { UseFormReturn } from 'react-hook-form';

import { Form } from 'src/components/hook-form';

import { FormHead } from 'src/auth/components/form-head';

import { SignInFooter } from './components/SignInFooter';
import { SignInHelpTips } from './components/SignInHelpTips';
import { SignInFormFields } from './components/SignInFormFields';

type Props = {
  t: (key: string) => string;
  methods: UseFormReturn<any>;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  isLoading: boolean;
};

/**
 * Sign-in form component
 * Orchestrates sub-components for clean structure
 */
export function SignInForm({ t, methods, onSubmit, isLoading }: Props) {
  const {
    formState: { errors, isSubmitting },
  } = methods;

  return (
    <>
      <FormHead title={t('SIGN_IN_TO_ACC')} sx={{ textAlign: 'center', mb: 4 }} />

      <Form methods={methods} onSubmit={onSubmit}>
        <SignInHelpTips />
        <SignInFormFields t={t} isLoading={isLoading || isSubmitting} errors={errors} />
        <SignInFooter t={t} />
      </Form>
    </>
  );
}
