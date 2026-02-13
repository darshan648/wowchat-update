import { Card, Stack, Button, useTheme } from '@mui/material';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { useChannelContext } from '../hooks';

type RenderPrevNextBtnProps = {
  isNextDisabled?: boolean;
  onNext?: () => void;
};

export const RenderPrevNextBtn = ({ isNextDisabled, onNext }: RenderPrevNextBtnProps) => {
  const theme = useTheme();
  const { t } = useTranslate('translation');
  const { onChangeStep, activeStep, steps } = useChannelContext();

  const isLastStep = activeStep === steps.length - 1;
  const isFirstStep = activeStep === 0;

  return (
    <Card variant="outlined" sx={{ mt: 4, mb: 2, p: 1.5 }}>
      <Stack
        direction="row"
        justifyContent={isLastStep ? 'flex-end' : 'space-between'}
        alignItems="center"
      >
        {!isLastStep && (
          <Button
            variant="contained"
            color="inherit"
            {...(isFirstStep
              ? { component: RouterLink, href: paths.channel.root }
              : { onClick: () => onChangeStep('back') })}
            startIcon={
              <Iconify
                icon={
                  theme.direction === 'rtl'
                    ? 'eva:arrow-ios-forward-fill'
                    : 'eva:arrow-ios-back-fill'
                }
              />
            }
          >
            {t('PREVIOUS')}
          </Button>
        )}

        <Stack direction="row" spacing={2}>
          <Button
            disabled={isNextDisabled}
            variant="contained"
            type="submit"
            onClick={() => onChangeStep('next')}
            endIcon={
              !isLastStep && (
                <Iconify
                  icon={
                    theme.direction === 'rtl'
                      ? 'eva:arrow-ios-back-fill'
                      : 'eva:arrow-ios-forward-fill'
                  }
                />
              )
            }
          >
            {isLastStep ? t('FINISH') : t('NEXT')}
          </Button>
        </Stack>
      </Stack>
    </Card>
  );
};
