import React from 'react';

import {
  Box,
  Card,
  Select,
  MenuItem,
  TextField,
  CardHeader,
  Typography,
  InputLabel,
  CardContent,
} from '@mui/material';

import { useTranslate } from 'src/locales';

interface VariableSelectorCardProps {
  headerVariables: string[];
  bodyVariables: string[];
  buttonVariables: string[];
  participants?: {
    contact?: Record<string, any>;
  };
  selectedVariables: any;
  handleVariableChange: (index: number, event: any) => void;
  customFieldInputs: { [key: number]: string };
  handleCustomFieldInputChange: (index: number, value: string) => void;
}

const VariableSelectorCard: React.FC<VariableSelectorCardProps> = ({
  headerVariables,
  bodyVariables,
  buttonVariables,
  participants,
  selectedVariables,
  handleVariableChange,
  customFieldInputs,
  handleCustomFieldInputChange,
}) => {
  const { t } = useTranslate('translation');
  const data = {
    firstName: 'FIRST_NAME',
    lastName: 'LAST_NAME',
    email: 'EMAIL',
    phone: 'PHONE',
    address: 'ADDRESS',
    pincode: 'PINCODE',
    city: 'CITY',
    country: 'COUNTRY',
  };

  const updateLabel = (text: string) =>
    text.replace(/\bButton\b/, t('BUTTON')).replace(/\bVariable\b/, t('VARIABLE'));

  return (
    <Card
      sx={{
        width: '100%',
        height: 'auto',
        maxWidth: '100%',
        p: { xs: 1, sm: 2 },
        borderRadius: '10px',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'auto',
        maxHeight: { xs: '80vh', md: '100%' },
        border: 'none',
        boxShadow: 'none',
      }}
    >
      <CardHeader
        sx={{
          pb: { xs: 1, sm: 2 },
          pt: { xs: 1, sm: 2 },
        }}
        title={
          <Typography
            variant="h6"
            sx={{
              wordBreak: 'break-word',
              fontSize: { xs: '1rem', sm: '1.25rem' },
            }}
          >
            {t('SELECT_VARIABLE')}
          </Typography>
        }
      />

      <CardContent>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: { xs: 1.5, sm: 2 } }}>
          {headerVariables.map((_, index) => (
            <Box key={`header-${index}`}>
              <InputLabel
                id={`header-variable-${index}`}
                sx={{
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  mb: 0.5,
                }}
              >
                {t('VARIABLE')} {index + 1}
              </InputLabel>
              <Select
                labelId={`header-variable-${index}`}
                value={selectedVariables[index] || ''}
                onChange={(event) => handleVariableChange(index, event)}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      maxHeight: 300,
                      overflowY: 'auto',
                      zIndex: 9999,
                    },
                  },
                  anchorOrigin: {
                    vertical: 'bottom',
                    horizontal: 'left',
                  },
                  transformOrigin: {
                    vertical: 'top',
                    horizontal: 'left',
                  },
                }}
                sx={{
                  width: '100%',
                  minHeight: { xs: '40px', sm: '56px' },
                  mb: { xs: 1, sm: 1.5 },
                  '& .MuiSelect-select': {
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                  },
                }}
                size={window.innerWidth < 600 ? 'small' : 'medium'}
              >
                <MenuItem value="customField" sx={{ fontStyle: 'italic', color: 'gray' }}>
                  + {t('CUSTOM_FIELD')}
                </MenuItem>
                {Object.entries(participants?.contact ?? {})
                  .filter(
                    ([entryKey, value]) =>
                      value !== null &&
                      value !== undefined &&
                      value !== '' &&
                      data[entryKey as keyof typeof data]
                  )
                  .map(([key]) => (
                    <MenuItem key={key} value={key}>
                      {t(data[key as keyof typeof data])}
                    </MenuItem>
                  ))}
              </Select>
              {selectedVariables[index] === 'customField' && (
                <TextField
                  label="Enter value"
                  variant="outlined"
                  size="small"
                  sx={{
                    mt: 1,
                    mb: { xs: 1, sm: 1.5 },
                    width: '100%',
                    '& .MuiInputBase-input': {
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                    },
                  }}
                  value={customFieldInputs[index] || ''}
                  onChange={(e) => handleCustomFieldInputChange(index, e.target.value)}
                />
              )}
            </Box>
          ))}

          {bodyVariables.map((_, index) => (
            <Box key={`body-${index}`}>
              <InputLabel
                id={`body-variable-${index}`}
                sx={{
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  mb: 0.5,
                }}
              >
                {t('VARIABLE')} {index + 1}
              </InputLabel>
              <Select
                fullWidth
                labelId={`body-variable-${index}`}
                value={selectedVariables[index + headerVariables?.length] || ''}
                onChange={(event) => {
                  handleVariableChange(index + headerVariables?.length, event);
                }}
                MenuProps={{
                  PaperProps: {
                    sx: {
                      maxHeight: 250,
                      overflowY: 'auto',
                      zIndex: 9999,
                    },
                  },
                  anchorOrigin: {
                    vertical: 'bottom',
                    horizontal: 'left',
                  },
                  transformOrigin: {
                    vertical: 'top',
                    horizontal: 'left',
                  },
                }}
                sx={{
                  minHeight: { xs: '40px', sm: '56px' },
                  mb: { xs: 1, sm: 1.5 },
                  '& .MuiSelect-select': {
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                  },
                }}
                size={window.innerWidth < 600 ? 'small' : 'medium'}
              >
                <MenuItem value="customField" sx={{ fontStyle: 'italic', color: 'gray' }}>
                  + {t('CUSTOM_FIELD')}
                </MenuItem>

                {Object.entries(participants?.contact ?? {})
                  .filter(
                    ([entryKey, value]) =>
                      value !== null &&
                      value !== undefined &&
                      value !== '' &&
                      data[entryKey as keyof typeof data]
                  )
                  .map(([key]) => (
                    <MenuItem key={key} value={key}>
                      {t(data[key as keyof typeof data])}
                    </MenuItem>
                  ))}
              </Select>

              {/* Custom text input shown only when "customField" is selected */}
              {selectedVariables[index + headerVariables?.length] === 'customField' && (
                <TextField
                  label="Enter value"
                  variant="outlined"
                  size="small"
                  sx={{
                    mt: 1,
                    mb: { xs: 1, sm: 1.5 },
                    width: '100%',
                    '& .MuiInputBase-input': {
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                    },
                  }}
                  value={customFieldInputs[index + headerVariables?.length] || ''}
                  onChange={(e) =>
                    handleCustomFieldInputChange(index + headerVariables?.length, e.target.value)
                  }
                />
              )}
            </Box>
          ))}

          {buttonVariables.map((variable, index) => (
            <Box key={`button-${index}`}>
              <InputLabel
                id={`button-variable-${index}`}
                sx={{
                  fontSize: { xs: '0.875rem', sm: '1rem' },
                  mb: 0.5,
                }}
              >
                {updateLabel(variable)}
              </InputLabel>
              <Select
                fullWidth
                labelId={`button-variable-${index}`}
                value={
                  selectedVariables[index + headerVariables?.length + bodyVariables?.length] || ''
                }
                onChange={(event) =>
                  handleVariableChange(
                    index + headerVariables?.length + bodyVariables?.length,
                    event
                  )
                }
                MenuProps={{
                  PaperProps: {
                    sx: {
                      maxHeight: 250,
                      overflowY: 'auto',
                      zIndex: 9999,
                    },
                  },
                  anchorOrigin: {
                    vertical: 'bottom',
                    horizontal: 'left',
                  },
                  transformOrigin: {
                    vertical: 'top',
                    horizontal: 'left',
                  },
                }}
                sx={{
                  minHeight: { xs: '40px', sm: '56px' },
                  mb: { xs: 1, sm: 1.5 },
                  '& .MuiSelect-select': {
                    fontSize: { xs: '0.875rem', sm: '1rem' },
                  },
                }}
                size={window.innerWidth < 600 ? 'small' : 'medium'}
              >
                <MenuItem value="customField" sx={{ fontStyle: 'italic', color: 'gray' }}>
                  + {t('CUSTOM_FIELD')}
                </MenuItem>
                {Object.entries(participants?.contact ?? {})
                  .filter(
                    ([entryKey, value]) =>
                      value !== null &&
                      value !== undefined &&
                      value !== '' &&
                      data[entryKey as keyof typeof data]
                  )
                  .map(([key]) => (
                    <MenuItem key={key} value={key}>
                      {t(data[key as keyof typeof data])}
                    </MenuItem>
                  ))}
              </Select>

              {selectedVariables[index + headerVariables?.length + bodyVariables?.length] ===
                'customField' && (
                <TextField
                  label="Enter value"
                  variant="outlined"
                  size="small"
                  sx={{
                    mt: 1,
                    mb: { xs: 1, sm: 1.5 },
                    width: '100%',
                    '& .MuiInputBase-input': {
                      fontSize: { xs: '0.875rem', sm: '1rem' },
                    },
                  }}
                  value={
                    customFieldInputs[index + headerVariables?.length + bodyVariables?.length] || ''
                  }
                  onChange={(e) =>
                    handleCustomFieldInputChange(
                      index + headerVariables?.length + bodyVariables?.length,
                      e.target.value
                    )
                  }
                />
              )}
            </Box>
          ))}
        </Box>
      </CardContent>
    </Card>
  );
};

export default VariableSelectorCard;
