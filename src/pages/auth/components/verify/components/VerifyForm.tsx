import type { UseFormReturn } from 'react-hook-form';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { alpha, useTheme } from '@mui/material';

import { Form, Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

type VerifyFormProps = {
  t: (key: string) => string;
  methods: UseFormReturn<any>;
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void>;
  isLoading: boolean;
  errors: any;
  firstNameValue: string;
  lastNameValue: string;
  codeValue: string;
};

export function VerifyForm({
  t,
  methods,
  onSubmit,
  isLoading,
  errors,
  firstNameValue,
  lastNameValue,
  codeValue,
}: VerifyFormProps) {
  const theme = useTheme();

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Box sx={{ gap: 3, display: 'flex', flexDirection: 'column' }}>
        <Box
          sx={{
            display: 'flex',
            gap: { xs: 3, sm: 2 },
            flexDirection: { xs: 'column', sm: 'row' },
          }}
        >
          <Field.Text
            name="firstName"
            label={t('FIRST_NAME')}
            slotProps={{
              inputLabel: { shrink: true },
              input: {
                sx: {
                  borderRadius: 2,
                  border: `1px solid ${errors.firstName ? theme.palette.error.main : alpha(theme.palette.divider, 0.2)}`,
                  background: alpha(theme.palette.background.paper, 0.9),
                  transition: 'all 0.3s ease',

                  '&:hover': {
                    borderColor: errors.firstName
                      ? theme.palette.error.main
                      : alpha(theme.palette.primary.main, 0.4),
                    background: alpha(theme.palette.background.paper, 1),
                  },
                  '&.Mui-focused': {
                    borderColor: errors.firstName
                      ? theme.palette.error.main
                      : theme.palette.primary.main,
                    boxShadow: errors.firstName
                      ? `0 0 0 3px ${alpha(theme.palette.error.main, 0.1)}`
                      : `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
                    background: theme.palette.background.paper,
                  },
                },
              },
            }}
          />
          <Field.Text
            name="lastName"
            label={t('LAST_NAME')}
            slotProps={{
              inputLabel: {
                shrink: true,
              },
              input: {
                sx: {
                  borderRadius: 2,
                  border: `1px solid ${errors.lastName ? theme.palette.error.main : alpha(theme.palette.divider, 0.2)}`,
                  background: alpha(theme.palette.background.paper, 0.9),
                  transition: 'all 0.3s ease',

                  '&:hover': {
                    borderColor: errors.lastName
                      ? theme.palette.error.main
                      : alpha(theme.palette.primary.main, 0.4),
                    background: alpha(theme.palette.background.paper, 1),
                  },
                  '&.Mui-focused': {
                    borderColor: errors.lastName
                      ? theme.palette.error.main
                      : theme.palette.primary.main,
                    boxShadow: errors.lastName
                      ? `0 0 0 3px ${alpha(theme.palette.error.main, 0.1)}`
                      : `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
                    background: theme.palette.background.paper,
                  },
                },
              },
            }}
          />
        </Box>

        <Field.Text
          name="email"
          label={t('EMAIL')}
          placeholder="example@gmail.com"
          slotProps={{
            inputLabel: { shrink: true },
            input: {
              sx: {
                borderRadius: 2,
                border: `1px solid ${errors.email ? theme.palette.error.main : alpha(theme.palette.divider, 0.2)}`,
                background: alpha(theme.palette.background.paper, 0.9),
                transition: 'all 0.3s ease',

                '&:hover': {
                  borderColor: errors.email
                    ? theme.palette.error.main
                    : alpha(theme.palette.primary.main, 0.4),
                  background: alpha(theme.palette.background.paper, 1),
                },
                '&.Mui-focused': {
                  borderColor: errors.email ? theme.palette.error.main : theme.palette.primary.main,
                  boxShadow: errors.email
                    ? `0 0 0 3px ${alpha(theme.palette.error.main, 0.1)}`
                    : `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
                  background: theme.palette.background.paper,
                },
              },
            },
          }}
          disabled
        />

        <Field.Code name="code" />

        <Button
          fullWidth
          size="large"
          type="submit"
          variant="contained"
          disabled={
            firstNameValue.length === 0 ||
            lastNameValue.length === 0 ||
            codeValue.length !== 6 ||
            isLoading
          }
        >
          {t('VERIFY')}
        </Button>
      </Box>
    </Form>
  );
}
