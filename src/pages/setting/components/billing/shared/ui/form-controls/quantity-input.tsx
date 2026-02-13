import { TextField, InputAdornment, IconButton } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

/**
 * Props for QuantityInput component
 */
export interface QuantityInputProps {
  /** Current quantity value */
  value: number;
  /** Callback when quantity changes */
  onChange: (quantity: number) => void;
  /** Minimum allowed quantity */
  min?: number;
  /** Maximum allowed quantity */
  max?: number;
  /** Disable the input */
  disabled?: boolean;
  /** Label for the field */
  label?: string;
  /** Show increment/decrement buttons */
  showButtons?: boolean;
  /** Size of the input */
  size?: 'small' | 'medium';
}

/**
 * Reusable quantity input component with increment/decrement buttons.
 *
 * @example
 * ```typescript
 * <QuantityInput
 *   value={quantity}
 *   onChange={setQuantity}
 *   min={1}
 *   max={999}
 *   showButtons
 * />
 * ```
 */
export function QuantityInput({
  value,
  onChange,
  min = 1,
  max = 999,
  disabled = false,
  label,
  showButtons = true,
  size = 'medium',
}: QuantityInputProps) {
  const { t } = useTranslate('translation');

  const handleIncrement = () => {
    if (value < max) {
      onChange(value + 1);
    }
  };

  const handleDecrement = () => {
    if (value > min) {
      onChange(value - 1);
    }
  };

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = parseInt(event.target.value, 10);

    if (isNaN(newValue)) {
      onChange(min);
      return;
    }

    // Clamp value between min and max
    const clampedValue = Math.min(Math.max(newValue, min), max);
    onChange(clampedValue);
  };

  return (
    <TextField
      type="number"
      value={value}
      onChange={handleChange}
      disabled={disabled}
      label={label || t('QUANTITY')}
      size={size}
      InputProps={{
        inputProps: {
          min,
          max,
          step: 1,
        },
        ...(showButtons && {
          startAdornment: (
            <InputAdornment position="start">
              <IconButton
                size="small"
                onClick={handleDecrement}
                disabled={disabled || value <= min}
                edge="start"
              >
                <Iconify icon="solar:minus-circle-bold" width={20} />
              </IconButton>
            </InputAdornment>
          ),
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                size="small"
                onClick={handleIncrement}
                disabled={disabled || value >= max}
                edge="end"
              >
                <Iconify icon="solar:add-circle-bold" width={20} />
              </IconButton>
            </InputAdornment>
          ),
        }),
      }}
      sx={{
        '& input[type=number]': {
          MozAppearance: 'textfield',
          textAlign: 'center',
        },
        '& input[type=number]::-webkit-outer-spin-button': {
          WebkitAppearance: 'none',
          margin: 0,
        },
        '& input[type=number]::-webkit-inner-spin-button': {
          WebkitAppearance: 'none',
          margin: 0,
        },
      }}
    />
  );
}
