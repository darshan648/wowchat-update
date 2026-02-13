import { Box, Button } from '@mui/material';

import { Iconify } from 'src/components/iconify';

import type { SignUpNavigationProps } from '../types';

/**
 * Navigation buttons for multi-step form
 */
export function SignUpNavigation({
  activeStep,
  isLoading,
  signUpBtnText,
  isSaveCancelBtnVisible,
  cancelBtnHandler,
  handlePrevStep,
  handleNextStep,
  t,
}: SignUpNavigationProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: 2,
        flexDirection: { xs: 'column', sm: 'row' },
      }}
    >
      <Box sx={{ display: 'flex', gap: 1 }}>
        {isSaveCancelBtnVisible && (
          <Button variant="outlined" color="inherit" onClick={cancelBtnHandler}>
            {t('CANCEL')}
          </Button>
        )}
        {activeStep > 0 && (
          <Button
            color="inherit"
            type="button"
            variant="outlined"
            disabled={isLoading}
            onClick={handlePrevStep}
            startIcon={<Iconify icon="eva:arrow-ios-back-fill" />}
          >
            {t('PREVIOUS')}
          </Button>
        )}
      </Box>

      <Button
        type={activeStep === 2 ? 'submit' : 'button'}
        variant="contained"
        disabled={isLoading}
        onClick={handleNextStep}
        endIcon={activeStep < 2 ? <Iconify icon="eva:arrow-ios-forward-fill" /> : undefined}
        sx={{ minWidth: 120 }}
      >
        {isLoading ? t('LOADING') : activeStep === 2 ? signUpBtnText : t('NEXT')}
      </Button>
    </Box>
  );
}
