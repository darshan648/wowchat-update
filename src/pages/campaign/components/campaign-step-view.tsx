import React from 'react';

import { Card, Box, Typography, useTheme } from '@mui/material';

import { useTranslate } from 'src/locales';

import { SelectAudience } from './audience';
import { useCampaignContext } from '../hooks';
import { CheckoutSteps } from './checkout-steps';
import { CreateChannel } from './create-channel';
import { CreateTemplate } from './create-template';
import { CampaignPreView } from './campaign-PreView';

export function CampaignStepView() {
  const { t } = useTranslate('translation');

  const { steps, activeStep, completed, handleStepHeader } = useCampaignContext();
  const theme = useTheme();

  return (
    <Box
      sx={{
        height: '100%',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: theme.palette.background.default,
        overflow: 'auto',
      }}
    >
      <Card
        sx={{
          width: '100%',
          height: '100%',
          boxShadow: 'none',
          background: `linear-gradient(135deg, ${theme.palette.background.paper} 0%, ${theme.palette.background.default} 100%)`,
          border: `1px solid ${theme.palette.divider}`,
          display: 'flex',
          flexDirection: 'column',
          p: { xs: 2, sm: 4 },
        }}
      >
        {/* Progress Stepper */}
        <Box sx={{ mb: 6, textAlign: 'center' }}>
          <Typography
            variant="h4"
            sx={{
              mb: 3,
              fontWeight: 700,
              background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {t('CREATE_CAMPAIGN')}
          </Typography>
          <CheckoutSteps steps={steps} activeStep={activeStep ?? 0} />
        </Box>

        {/* Step Content */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            px: { xs: 1, sm: 3 },
            pb: 4,
          }}
        >
          <Typography
            variant="h5"
            sx={{
              mb: 4,
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: theme.palette.primary.main,
              }}
            />
            {handleStepHeader?.() ?? ''}
          </Typography>

          {activeStep === 0 && <CreateChannel />}
          {activeStep === 1 && <CreateTemplate />}
          {activeStep === 2 && <SelectAudience />}
          {activeStep === 3 && <CampaignPreView />}
        </Box>
      </Card>
    </Box>
  );
}
