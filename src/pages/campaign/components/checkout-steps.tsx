import React from 'react';

import { Box, Typography, styled } from '@mui/material';

import { CheckoutContextValue } from 'src/types/checkout';

type Props = {
  steps: CheckoutContextValue['steps'];
  activeStep: CheckoutContextValue['activeStep'];
};

const ModernStepConnector = styled(Box)(({ theme }) => ({
  height: 3,
  backgroundColor: theme.palette.divider,
  flex: 1,
  margin: '0 8px',
  position: 'relative',
  '&.completed': {
    backgroundColor: theme.palette.primary.main,
  },
  '&.active': {
    background: `linear-gradient(90deg, ${theme.palette.primary.main} 50%, ${theme.palette.divider} 50%)`,
  },
}));

const StepCircle = styled(Box)(({ theme }) => ({
  width: 32,
  height: 32,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: theme.palette.action.disabledBackground,
  color: theme.palette.text.secondary,
  fontWeight: 600,
  fontSize: '0.875rem',
  transition: 'all 0.3s ease',
  '&.active': {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
    boxShadow: `0 4px 12px ${theme.palette.primary.main}40`,
  },
  '&.completed': {
    backgroundColor: theme.palette.primary.main,
    color: theme.palette.primary.contrastText,
  },
}));

export function CheckoutSteps({ steps, activeStep }: Props) {
  const currentStep = activeStep ?? -1; // fallback to -1 if null

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', px: 2 }}>
      {steps.map((step, index) => (
        <React.Fragment key={step}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
            <StepCircle
              className={`${index === currentStep ? 'active' : ''} ${index < currentStep ? 'completed' : ''}`}
            >
              {index < currentStep ? '✓' : index + 1}
            </StepCircle>
            <Typography
              variant="body2"
              sx={{
                mt: 1,
                fontWeight: index === currentStep ? 600 : 400,
                color: index <= currentStep ? 'text.primary' : 'text.secondary',
                textAlign: 'center',
                maxWidth: 120,
              }}
            >
              {step}
            </Typography>
          </Box>
          {index < steps.length - 1 && (
            <ModernStepConnector
              className={`${index < currentStep ? 'completed' : ''} ${index === currentStep ? 'active' : ''}`}
            />
          )}
        </React.Fragment>
      ))}
    </Box>
  );
}
