import { Autocomplete, TextField, Box, Typography, Chip } from '@mui/material';

import { useTranslate } from 'src/locales';

import { formatPrice } from '../../../utils/format-price';

/**
 * Addon option interface
 */
export interface AddonOption {
  id: string;
  label: string;
  name?: string;
  description?: string;
  price?: number;
  period_unit?: string;
  currency_code?: string;
  [key: string]: any;
}

/**
 * Props for AddonSelector component
 */
interface AddonSelectorProps {
  /** Available addon options */
  options: AddonOption[];
  /** Currently selected addon ID */
  value?: string;
  /** Callback when selection changes */
  onChange: (option: AddonOption | null) => void;
  /** Disable the selector */
  disabled?: boolean;
  /** Label for the field */
  label?: string;
  /** Placeholder text */
  placeholder?: string;
  /** Show price in options */
  showPrice?: boolean;
  /** Show description in options */
  showDescription?: boolean;
  /** Required field */
  required?: boolean;
  /** Error state */
  error?: boolean;
  /** Helper text */
  helperText?: string;
}

/**
 * Reusable addon selector component with rich option display.
 * Shows addon name, description, and price.
 *
 * @example
 * ```typescript
 * <AddonSelector
 *   options={addonOptions}
 *   value={selectedAddon?.id}
 *   onChange={handleAddonChange}
 *   showPrice
 *   showDescription
 * />
 * ```
 */
export function AddonSelector({
  options,
  value,
  onChange,
  disabled = false,
  label,
  placeholder,
  showPrice = true,
  showDescription = false,
  required = false,
  error = false,
  helperText,
}: AddonSelectorProps) {
  const { t } = useTranslate('translation');

  // Find selected option
  const selectedOption = options.find((opt) => opt.id === value) || null;

  // Format period unit for display
  const formatPeriod = (periodUnit?: string) => {
    if (!periodUnit) return '';
    const periodMap: Record<string, string> = {
      month: t('MONTHLY'),
      year: t('YEARLY'),
      week: t('WEEKLY'),
      day: t('DAILY'),
    };
    return periodMap[periodUnit.toLowerCase()] || periodUnit;
  };

  return (
    <Autocomplete
      options={options}
      value={selectedOption}
      onChange={(_, newValue) => {
        onChange(newValue);
      }}
      getOptionLabel={(option) => option.label || option.name || ''}
      isOptionEqualToValue={(option, val) => option.id === val.id}
      disabled={disabled}
      renderOption={(props, option) => (
        <Box component="li" {...props} key={option.id}>
          <Box sx={{ width: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {option.label || option.name}
              </Typography>
              {showPrice && option.price !== undefined && (
                <Chip
                  label={`${option.currency_code || 'SAR'} ${formatPrice(option.price)}${
                    option.period_unit ? `/${formatPeriod(option.period_unit)}` : ''
                  }`}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              )}
            </Box>
            {showDescription && option.description && (
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                {option.description}
              </Typography>
            )}
          </Box>
        </Box>
      )}
      renderInput={(params) => (
        <TextField
          {...params}
          label={label || t('SELECT_ADDON')}
          placeholder={placeholder || t('CHOOSE_ADDON')}
          required={required}
          error={error}
          helperText={helperText}
        />
      )}
      sx={{ width: '100%' }}
    />
  );
}
