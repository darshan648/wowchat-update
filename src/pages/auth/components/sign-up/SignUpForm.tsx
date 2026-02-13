import { Box, useTheme } from '@mui/material';

import { Form } from 'src/components/hook-form';

import { SignUpErrors } from './components/SignUpErrors';
import { useSignUpFields } from './hooks/useSignUpFields';
import { SignUpProgress } from './components/SignUpProgress';
import { SignUpNavigation } from './components/SignUpNavigation';
import { CompanyInfoStep } from './components/steps/CompanyInfoStep';
import { PersonalInfoStep } from './components/steps/PersonalInfoStep';
import { PlanSelectionStep } from './components/steps/PlanSelectionStep';

import type { SignUpFormProps } from './types';

/**
 * Multi-step sign-up form component
 * Orchestrates 3-step registration flow
 */
export function SignUpForm({
  onSubmitHandler,
  signUpBtnText,
  isLoading,
  isDialogOpen,
  isSaveCancelBtnVisible = false,
  cancelBtnHandler = () => {},
  isTeantListView = false,
}: SignUpFormProps) {
  const theme = useTheme();

  const {
    t,
    methods,
    onSubmit,
    planList,
    formErrors,
    showPassword,
    activeStep,
    handleNextStep,
    handlePrevStep,
  } = useSignUpFields({
    onSubmitHandler,
    isDialogOpen,
    isTeantListView,
  });

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Box sx={{ gap: 3, display: 'flex', flexDirection: 'column', width: '100%' }}>
        <SignUpErrors formErrors={formErrors} />

        <Box sx={{ gap: 3, display: 'flex', flexDirection: 'column' }}>
          {activeStep === 0 && <PersonalInfoStep theme={theme} showPassword={showPassword} />}
          {activeStep === 1 && <CompanyInfoStep theme={theme} />}
          {activeStep === 2 && <PlanSelectionStep theme={theme} planList={planList} />}
        </Box>

        <SignUpNavigation
          activeStep={activeStep}
          isLoading={isLoading}
          signUpBtnText={signUpBtnText}
          isSaveCancelBtnVisible={isSaveCancelBtnVisible}
          cancelBtnHandler={cancelBtnHandler}
          handlePrevStep={handlePrevStep}
          handleNextStep={handleNextStep}
          t={t}
        />

        <SignUpProgress activeStep={activeStep} t={t} />
      </Box>
    </Form>
  );
}
