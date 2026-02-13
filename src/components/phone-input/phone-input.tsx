import type { TextFieldProps } from '@mui/material/TextField';
import type { Value, Country } from 'react-phone-number-input/input';

import { parsePhoneNumber } from 'react-phone-number-input';
import PhoneNumberInput from 'react-phone-number-input/input';
import { useRef, useState, useEffect, forwardRef, useCallback, startTransition } from 'react';

import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import { inputBaseClasses } from '@mui/material/InputBase';

import { countries } from 'src/assets/data/countries';

import { Iconify } from '../iconify';
import { CountryListPopover } from './list-popover';

import type { PhoneInputProps } from './types';

// ----------------------------------------------------------------------

export const PhoneInput = forwardRef<HTMLDivElement, PhoneInputProps>((props, ref) => {
  const {
    sx,
    size,
    value,
    label,
    onChange,
    placeholder,
    disableSelect,
    variant = 'outlined',
    country: inputCountryCode,
    endAdornment,
    ...other
  } = props;

  const defaultCountryCode = getCountryCode(value, inputCountryCode ?? 'US');

  const [selectedCountry, setSelectedCountry] = useState<Country | '00'>(defaultCountryCode);
  const [searchCountry, setSearchCountry] = useState('');

  const hasLabel = !!label;

  const cleanValue = value?.replace(/[\s-]+/g, '');

  const handleClear = useCallback(() => {
    onChange('' as Value);
  }, [onChange]);

  const rawInputRef = useRef('');

  useEffect(() => {
    if (
      defaultCountryCode &&
      defaultCountryCode !== selectedCountry &&
      !cleanValue?.startsWith('0') &&
      !cleanValue?.startsWith('+0')
    ) {
      if (cleanValue || !selectedCountry) {
        setSelectedCountry(defaultCountryCode);
      }
    }
  }, [defaultCountryCode, selectedCountry, cleanValue]);

  const handleClickCountry = (inputValue: Country | string) => {
    startTransition(() => {
      setSelectedCountry(inputValue as Country | '00');
    });
  };

  const handleSearchCountry = (inputValue: string) => {
    setSearchCountry(inputValue);
  };

  return (
    <Box
      sx={[
        () => ({
          '--popover-button-mr': '12px',
          '--popover-button-height': '22px',
          '--popover-button-width': variant === 'standard' ? '48px' : '60px',
          position: 'relative',
          ...(!disableSelect && {
            [`& .${inputBaseClasses.input}`]: {
              pl: 'calc(var(--popover-button-width) + var(--popover-button-mr))',
            },
          }),
        }),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
    >
      {!disableSelect && (
        <CountryListPopover
          countries={countries}
          searchCountry={searchCountry}
          countryCode={selectedCountry}
          onClickCountry={handleClickCountry}
          onSearchCountry={handleSearchCountry}
          sx={{
            pl: variant === 'standard' ? 0 : 1.5,
            ...(variant === 'standard' && hasLabel && { mt: size === 'small' ? '16px' : '20px' }),
            ...((variant === 'filled' || variant === 'outlined') && {
              mt: size === 'small' ? '8px' : '16px',
            }),
            ...(variant === 'filled' && hasLabel && { mt: size === 'small' ? '21px' : '25px' }),
          }}
        />
      )}

      <PhoneNumberInput
        // defaultCountry="SA"
        international
        ref={ref}
        size={size}
        label={label}
        value={cleanValue}
        variant={variant}
        onChange={(newValue: Value) => {
          const rawValue = rawInputRef.current;

          if (selectedCountry === '00' && rawValue) {
            onChange(rawValue as Value);
            return;
          }

          if (
            !newValue &&
            rawValue &&
            (selectedCountry === '00' ||
              !selectedCountry ||
              rawValue.startsWith('0') ||
              rawValue.startsWith('+0'))
          ) {
            onChange(rawValue as Value);
          } else {
            onChange(newValue);
          }
        }}
        hiddenLabel={!label}
        country={selectedCountry === '00' ? undefined : selectedCountry}
        inputComponent={CustomInput}
        placeholder={placeholder ?? 'Enter phone number'}
        onRawChange={(event: React.ChangeEvent<HTMLInputElement>) => {
          const inputValue = event.target.value;
          rawInputRef.current = inputValue;
          if (inputValue.startsWith('0') || inputValue.startsWith('+0')) {
            setSelectedCountry('00' as Country);
          }
        }}
        slotProps={{
          inputLabel: { shrink: true },
          input: {
            endAdornment: (
              <InputAdornment position="end">
                {cleanValue && (
                  <IconButton size="small" edge="end" onClick={handleClear}>
                    <Iconify width={16} icon="mingcute:close-line" />
                  </IconButton>
                )}
                {endAdornment}
              </InputAdornment>
            ),
          },
        }}
        {...other}
      />
    </Box>
  );
});

// ----------------------------------------------------------------------

const CustomInput = forwardRef<
  HTMLInputElement,
  TextFieldProps & { onRawChange?: (event: React.ChangeEvent<HTMLInputElement>) => void }
>((props, ref) => {
  const { onRawChange, onChange, ...other } = props;

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (onRawChange) {
      onRawChange(event);
    }
    if (onChange) {
      onChange(event);
    }
  };

  return <TextField inputRef={ref} onChange={handleChange} {...other} />;
});

// ----------------------------------------------------------------------

// ----------------------------------------------------------------------

function getCountryCode(inputValue: string, countryCode?: Country | '00'): Country | '00' {
  if (inputValue) {
    const phoneNumber = parsePhoneNumber(inputValue);
    return phoneNumber?.country as Country;
  }

  return countryCode as Country | '00';
}
