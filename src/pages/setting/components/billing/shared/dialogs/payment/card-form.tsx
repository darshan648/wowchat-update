import { useForm, Controller } from 'react-hook-form';

import { Box, Stack, Button, TextField, InputAdornment } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import type { CardFormValues } from './use-payment-flow';

/**
 * Props for CardForm component
 */
interface CardFormProps {
  onSubmit: (values: CardFormValues) => void;
  isLoading?: boolean;
  disabled?: boolean;
}

/**
 * Detects card type from card number
 */
function detectCardType(number: string): 'visa' | 'mastercard' | 'amex' | 'unknown' {
  const cleaned = number.replace(/\s/g, '');

  if (/^4/.test(cleaned)) return 'visa';
  if (/^5[1-5]/.test(cleaned)) return 'mastercard';
  if (/^3[47]/.test(cleaned)) return 'amex';

  return 'unknown';
}

/**
 * Formats card number with spaces
 */
function formatCardNumber(value: string): string {
  const cleaned = value.replace(/\s/g, '');
  const chunks = cleaned.match(/.{1,4}/g) || [];
  return chunks.join(' ');
}

/**
 * Card input form component for payment processing.
 * Handles card number, expiry, CVV, and cardholder name.
 *
 * @example
 * ```typescript
 * <CardForm
 *   onSubmit={handleTokenize}
 *   isLoading={isProcessing}
 * />
 * ```
 */
export function CardForm({ onSubmit, isLoading = false, disabled = false }: CardFormProps) {
  const { t } = useTranslate('translation');

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<CardFormValues>({
    defaultValues: {
      name: '',
      cardNumber: '',
      expiryMonth: '',
      expiryYear: '',
      cvc: '',
    },
  });

  const cardNumber = watch('cardNumber');
  const cardType = detectCardType(cardNumber);

  // Get card icon
  const getCardIcon = () => {
    switch (cardType) {
      case 'visa':
        return 'logos:visa';
      case 'mastercard':
        return 'logos:mastercard';
      case 'amex':
        return 'logos:amex';
      default:
        return 'solar:card-bold';
    }
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <Stack spacing={3}>
        {/* Cardholder Name */}
        <Controller
          name="name"
          control={control}
          rules={{
            required: t('FIELD_REQUIRED'),
            minLength: {
              value: 3,
              message: t('NAME_TOO_SHORT'),
            },
          }}
          render={({ field }) => (
            <TextField
              {...field}
              label={t('CARDHOLDER_NAME')}
              placeholder="John Doe"
              disabled={disabled || isLoading}
              error={!!errors.name}
              helperText={errors.name?.message}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon="solar:user-bold" width={20} />
                  </InputAdornment>
                ),
              }}
            />
          )}
        />

        {/* Card Number */}
        <Controller
          name="cardNumber"
          control={control}
          rules={{
            required: t('FIELD_REQUIRED'),
            validate: (value) => {
              const cleaned = value.replace(/\s/g, '');
              if (cleaned.length < 13 || cleaned.length > 19) {
                return t('INVALID_CARD_NUMBER');
              }
              return true;
            },
          }}
          render={({ field: { onChange, value, ...field } }) => (
            <TextField
              {...field}
              value={value}
              onChange={(e) => {
                const formatted = formatCardNumber(e.target.value);
                if (formatted.replace(/\s/g, '').length <= 19) {
                  onChange(formatted);
                }
              }}
              label={t('CARD_NUMBER')}
              placeholder="1234 5678 9012 3456"
              disabled={disabled || isLoading}
              error={!!errors.cardNumber}
              helperText={errors.cardNumber?.message}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <Iconify icon={getCardIcon()} width={24} />
                  </InputAdornment>
                ),
              }}
            />
          )}
        />

        {/* Expiry and CVC */}
        <Stack direction="row" spacing={2}>
          {/* Expiry Month */}
          <Controller
            name="expiryMonth"
            control={control}
            rules={{
              required: t('FIELD_REQUIRED'),
              validate: (value) => {
                const month = parseInt(value, 10);
                if (month < 1 || month > 12) {
                  return t('INVALID_MONTH');
                }
                return true;
              },
            }}
            render={({ field: { onChange, value, ...field } }) => (
              <TextField
                {...field}
                value={value}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  if (val.length <= 2) {
                    onChange(val);
                  }
                }}
                label={t('MONTH')}
                placeholder="MM"
                disabled={disabled || isLoading}
                error={!!errors.expiryMonth}
                helperText={errors.expiryMonth?.message}
                sx={{ flex: 1 }}
              />
            )}
          />

          {/* Expiry Year */}
          <Controller
            name="expiryYear"
            control={control}
            rules={{
              required: t('FIELD_REQUIRED'),
              validate: (value) => {
                const year = parseInt(value, 10);
                const currentYear = new Date().getFullYear() % 100;
                if (year < currentYear) {
                  return t('CARD_EXPIRED');
                }
                return true;
              },
            }}
            render={({ field: { onChange, value, ...field } }) => (
              <TextField
                {...field}
                value={value}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  if (val.length <= 2) {
                    onChange(val);
                  }
                }}
                label={t('YEAR')}
                placeholder="YY"
                disabled={disabled || isLoading}
                error={!!errors.expiryYear}
                helperText={errors.expiryYear?.message}
                sx={{ flex: 1 }}
              />
            )}
          />

          {/* CVC */}
          <Controller
            name="cvc"
            control={control}
            rules={{
              required: t('FIELD_REQUIRED'),
              validate: (value) => {
                if (value.length < 3 || value.length > 4) {
                  return t('INVALID_CVC');
                }
                return true;
              },
            }}
            render={({ field: { onChange, value, ...field } }) => (
              <TextField
                {...field}
                value={value}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, '');
                  if (val.length <= 4) {
                    onChange(val);
                  }
                }}
                label={t('CVC')}
                placeholder="123"
                type="password"
                disabled={disabled || isLoading}
                error={!!errors.cvc}
                helperText={errors.cvc?.message}
                sx={{ flex: 1 }}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <Iconify icon="solar:question-circle-bold" width={20} />
                    </InputAdornment>
                  ),
                }}
              />
            )}
          />
        </Stack>

        {/* Submit Button */}
        <Button
          type="submit"
          variant="contained"
          size="large"
          disabled={disabled || isLoading}
          fullWidth
          sx={{ mt: 2 }}
        >
          {isLoading ? t('PROCESSING') : t('PAY_NOW')}
        </Button>
      </Stack>
    </Box>
  );
}
