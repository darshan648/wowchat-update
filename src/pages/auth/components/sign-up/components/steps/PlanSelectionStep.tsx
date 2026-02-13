import { useEffect } from 'react';
import { useFormContext } from 'react-hook-form';

import { MenuItem, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { Field } from 'src/components/hook-form';

import { useStepStyles } from '../../hooks/use-step-styles';

import type { StepComponentProps } from '../../types';

interface PlanSelectionStepProps extends StepComponentProps {
  planList: any[];
}

/**
 * Step 3: Plan selection fields
 */
export function PlanSelectionStep({ theme, planList }: PlanSelectionStepProps) {
  const { t } = useTranslate('translation');
  const { setValue, watch } = useFormContext();

  const { selectSx } = useStepStyles(theme);

  const selectedPlanId = watch('planId');

  useEffect(() => {
    const selectedPlan = planList.find((plan) => plan.id === selectedPlanId);

    if (selectedPlan?.chargebeeId) {
      setValue('chargebeeId', selectedPlan.chargebeeId);
    }
  }, [selectedPlanId, planList, setValue]);

  return (
    <>
      <Typography
        variant="h5"
        sx={{ mb: 2, color: 'primary.main', fontWeight: 600, textAlign: 'center' }}
      >
        {t('CHOOSE_YOUR_PLAN')}
      </Typography>

      <Field.Select
        name="planId"
        label={t('PLAN')}
        sx={selectSx}
        slotProps={{
          inputLabel: { shrink: true },
          input: {
            startAdornment: (
              <Iconify icon="icon-park-outline:plan" width={20} style={{ marginRight: 8 }} />
            ),
          },
        }}
      >
        {planList
          .sort((a: any, b: any) => {
            const order = (plan: any) => {
              const isStarter = plan.metadata?.id === 11;
              const isPremium = plan.metadata?.id === 12;
              const isMonthly = plan.period_unit === 'month';
              const isYearly = plan.period_unit === 'year';

              if (isStarter && isMonthly) return 1;
              if (isPremium && isMonthly) return 2;
              if (isStarter && isYearly) return 3;
              if (isPremium && isYearly) return 4;
              return 99;
            };
            return order(a) - order(b);
          })
          .map((option: any) => {
            const billingCycle = option.period_unit === 'year' ? t('YEARLY') : t('MONTHLY');
            return (
              <MenuItem key={option.id} value={option.id}>
                {option.name} ({billingCycle})
              </MenuItem>
            );
          })}
      </Field.Select>

      <Field.Select
        name="planQuantity"
        label={t('NUMBER_OF_USERS')}
        sx={selectSx}
        slotProps={{
          inputLabel: { shrink: true },
          input: {
            startAdornment: <Iconify icon="mdi:users" width={20} style={{ marginRight: 8 }} />,
          },
        }}
      >
        {Array.from(new Array(100)).map((_, index) => (
          <MenuItem key={index} value={String(index + 1)}>
            {index + 1} {t('USERS')}
          </MenuItem>
        ))}
      </Field.Select>
    </>
  );
}
