import { useState } from 'react';

import { alpha } from '@mui/material/styles';
import { Box, Link, Button } from '@mui/material';

import { paths } from 'src/routes/paths';
import { RouterLink } from 'src/routes/components';

import { PasswordField } from 'src/pages/channel/shared';

import { Iconify } from 'src/components/iconify';
import { Field } from 'src/components/hook-form';

interface SignInFormFieldsProps {
  t: (key: string) => string;
  isLoading: boolean;
  errors: any;
}

/**
 * Sign-in form fields component
 * Email, password fields with submit button
 */
export function SignInFormFields({ t, isLoading, errors }: SignInFormFieldsProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <Box sx={{ gap: 3, display: 'flex', flexDirection: 'column' }}>
      {/* Email Field */}
      <Box sx={{ position: 'relative' }}>
        <Field.Text
          name="email"
          label={t('EMAIL_ADDRESS')}
          placeholder="example@gmail.com"
          sx={{ backgroundColor: 'transparent !important' }}
          slotProps={{
            inputLabel: { shrink: true },
            input: {
              startAdornment: <Iconify icon="solar:letter-bold" width={20} sx={{ mr: 1 }} />,
            },
          }}
        />
      </Box>

      {/* Password Field with Forgot Link */}
      <Box sx={{ gap: 1.5, display: 'flex', flexDirection: 'column' }}>
        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Link
            component={RouterLink}
            href={paths.auth.resetPassword}
            variant="body2"
            sx={{
              color: 'primary.main',
              textDecoration: 'none',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: 0.5,
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            {t('FORGOT_PWD')}
            <Iconify icon="solar:arrow-right-bold" width={14} />
          </Link>
        </Box>

        <Box sx={{ position: 'relative' }}>
          <PasswordField name="password" label={t('PASSWORD')} placeholder={t('ENTER_PASSWORD')} />
        </Box>
      </Box>

      {/* Remember Me Checkbox */}
      <Box sx={{ display: 'flex', alignItems: 'center', mt: -1 }}>
        <Field.Checkbox
          name="rememberMe"
          label={t('REMEMBER_ME')}
          sx={{
            '& .MuiFormControlLabel-label': {
              fontSize: '0.875rem',
              fontWeight: 500,
              color: 'text.secondary',
            },
          }}
        />
      </Box>

      {/* Submit Button */}
      <Button
        fullWidth
        color="primary"
        size="large"
        type="submit"
        variant="contained"
        disabled={isLoading || Object.keys(errors).length > 0}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        sx={{ height: 48 }}
      >
        {isLoading ? (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Box
              sx={{
                width: 16,
                height: 16,
                border: `2px solid ${alpha('#fff', 0.3)}`,
                borderTop: `2px solid #fff`,
                borderRadius: '50%',
                animation: 'spin 1s linear infinite',
              }}
            />
            {t('SIGNING_IN')}
          </Box>
        ) : (
          t('SIGN_IN')
        )}

        <Box
          sx={{
            position: 'absolute',
            right: 20,
            transition: 'all 0.3s ease',
            transform:
              isHovered && Object.keys(errors).length === 0 ? 'translateX(0)' : 'translateX(10px)',
            opacity: isHovered && Object.keys(errors).length === 0 ? 1 : 0,
          }}
        >
          <Iconify icon="solar:arrow-right-bold" width={20} />
        </Box>
      </Button>
    </Box>
  );
}
