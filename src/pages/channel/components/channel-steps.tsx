import type { StepperProps } from '@mui/material/Stepper';
import type { stepHeader, ChannelContextValue } from 'src/types/checkout';

import Box from '@mui/material/Box';
import Step from '@mui/material/Step';
import Stepper from '@mui/material/Stepper';
import { styled } from '@mui/material/styles';
import StepLabel, { stepLabelClasses } from '@mui/material/StepLabel';
import MuiStepConnector, { stepConnectorClasses } from '@mui/material/StepConnector';

import { Iconify } from 'src/components/iconify';

import { TruncatedText } from '../shared/truncated-text';

type Props = StepperProps & {
  steps: stepHeader[];
  activeStep: ChannelContextValue['activeStep'];
  channelState: ChannelContextValue['state'];
};

export function ChannelSteps({ steps, activeStep, channelState, sx, ...other }: Props) {
  return (
    <Stepper
      orientation="vertical"
      activeStep={activeStep}
      connector={<StepConnector />}
      sx={[
        {
          mb: { xs: 3, md: 5 },
          borderRadius: 3,
          p: 3,
          border: '1px solid',
          borderColor: 'divider',
        },
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...other}
    >
      {steps.map((label, index) => (
        <Step key={label.header}>
          <StepLabel
            slots={{ stepIcon: StepIcon }}
            sx={{
              [`& .${stepLabelClasses.label}`]: {
                fontWeight: 'fontWeightSemiBold',
                transition: 'all 0.3s ease',
              },
            }}
          >
            <Box sx={{ py: 1 }}>
              <TruncatedText
                text={label.header}
                variant="h6"
                lineClamp={2}
                color={activeStep >= index ? 'primary.main' : 'text.primary'}
                sx={{
                  fontWeight: activeStep >= index ? 'fontWeightBold' : 'fontWeightSemiBold',
                  fontSize: { xs: '1rem', md: '1.125rem' },
                  mb: 0.5,
                  cursor: 'pointer',
                }}
              />
              <TruncatedText
                text={label.description}
                variant="body2"
                lineClamp={2}
                color="text.disabled"
                sx={{ lineHeight: 1.6, fontSize: '0.875rem', cursor: 'pointer' }}
              />
            </Box>
          </StepLabel>
        </Step>
      ))}
    </Stepper>
  );
}

// ----------------------------------------------------------------------

const StepConnector = styled(MuiStepConnector)(({ theme }) => ({
  top: 12,
  left: 'calc(-50% + 24px)',
  right: 'calc(50% + 24px)',
  [`& .${stepConnectorClasses.line}`]: {
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: theme.vars.palette.divider,
    minHeight: '60px',
    borderRadius: 2,
    transition: 'all 0.3s ease',
  },
  [`&.${stepConnectorClasses.active}, &.${stepConnectorClasses.completed}`]: {
    [`& .${stepConnectorClasses.line}`]: {
      borderColor: theme.vars.palette.primary.main,
      borderTopWidth: 3,
      borderLeftWidth: 3,
    },
  },
}));

type StepIconProps = {
  active?: boolean;
  completed?: boolean;
};

function StepIcon({ active, completed }: StepIconProps) {
  return (
    <Box
      sx={{
        width: 32,
        height: 32,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        borderRadius: '50%',
        border: '2px solid',
        borderColor: completed ? 'primary.main' : active ? 'primary.main' : 'divider',
        backgroundColor: completed ? 'primary.main' : active ? 'primary.light' : 'transparent',
        color: completed ? 'white' : active ? 'primary.main' : 'text.disabled',
        transition: 'all 0.3s ease',
        boxShadow: completed
          ? '0 4px 12px rgba(0, 0, 0, 0.1)'
          : active
            ? '0 2px 8px rgba(0, 0, 0, 0.1)'
            : 'none',
        position: 'relative',
        '&::before': active
          ? {
              content: '""',
              position: 'absolute',
              width: '100%',
              height: '100%',
              borderRadius: '50%',
              border: '2px solid',
              borderColor: 'primary.main',
              animation: 'pulse 2s infinite',
            }
          : {},
        '@keyframes pulse': {
          '0%': {
            transform: 'scale(1)',
            opacity: 1,
          },
          '70%': {
            transform: 'scale(1.5)',
            opacity: 0,
          },
          '100%': {
            transform: 'scale(1.5)',
            opacity: 0,
          },
        },
      }}
    >
      {completed ? (
        <Iconify icon="eva:checkmark-fill" width={18} sx={{ color: 'white' }} />
      ) : active ? (
        <Box
          sx={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: 'primary.main',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
          }}
        />
      ) : (
        <Box
          sx={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: 'currentColor',
            opacity: 0.7,
          }}
        />
      )}
    </Box>
  );
}
