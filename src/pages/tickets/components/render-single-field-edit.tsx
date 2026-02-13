import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Stack, Tooltip, Skeleton, IconButton, Typography } from '@mui/material';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { FormEditorField } from 'src/components/singlefieldedit/form-editor-field';
import { FormInputField } from 'src/components/singlefieldedit/form-input-text-field';
import { FromDropdownField } from 'src/components/singlefieldedit/form-input-dropdown-field';
import { FormAutoCompleteField } from 'src/components/singlefieldedit/form-autocomplete-field';
import { FormAssignField } from 'src/components/singlefieldedit/from-input-assign-multiselect-field';

interface ISingleEditField {
  name: string;
  type?: 'select' | 'text' | 'date' | 'number' | 'dynamicSelect' | 'editor' | 'multiAssignSelect';
  label: string;
  value: string | any | undefined;
  options?: { label: string; value: string }[] | [];
  handleOnSubmit: (data: any) => boolean | Promise<boolean>;
  resolverFldSchema?: { name: string; required: boolean }[];
  icon: string;
  isEdit?: boolean;
  isLink?: any;
  rcdType?: string;
  loader?: boolean;
}

export const RenderSingleFieldEdit = ({
  name,
  type,
  label,
  value,
  handleOnSubmit,
  options,
  resolverFldSchema,
  icon,
  isEdit = true,
  isLink = null,
  rcdType = '',
  loader = false,
}: ISingleEditField) => {
  const { t } = useTranslate('translation');

  const renderEditField = () => {
    switch (type) {
      case 'select':
        return (
          <FromDropdownField
            name={name}
            label={t(label)}
            defaultValue={value as string | undefined}
            isEditable={isEdit}
            options={options?.map((opt) => ({ ...opt, label: t(opt.label) })) ?? []}
            resolver={zodResolver(validationSchema(resolverFldSchema, t))}
            handleOnSubmit={handleOnSubmit}
          />
        );
      case 'text':
      case 'number':
      case 'date':
        return (
          <FormInputField
            name={name}
            label={t(label)}
            defaultValue={
              typeof value === 'number' ? String(value) : ((value ?? '') as string | undefined)
            }
            isEditable={isEdit}
            resolver={name !== 'createdAt' && zodResolver(validationSchema(resolverFldSchema, t))}
            handleOnSubmit={handleOnSubmit}
          />
        );
      case 'dynamicSelect':
        return (
          <FormAutoCompleteField
            name={name}
            label={t(label)}
            defaultValue={value}
            isEditable={isEdit}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            resolver={zodResolver(validationSchema(resolverFldSchema, t))}
            handleOnSubmit={handleOnSubmit}
            isLink={isLink}
            rcdType={rcdType}
          />
        );
      case 'multiAssignSelect':
        return (
          <FormAssignField
            name={name}
            defaultValue={value}
            isEditable={isEdit}
            isOptionEqualToValue={(a, b) => a.id === b.id}
            resolver={zodResolver(validationSchema(resolverFldSchema, t))}
            handleOnSubmit={handleOnSubmit}
            isLink={isLink}
          />
        );
      case 'editor':
        return (
          <FormEditorField
            name={name}
            label={t(label)}
            defaultValue={value as string | undefined}
            resolver={zodResolver(validationSchema(resolverFldSchema, t))}
            handleOnSubmit={handleOnSubmit}
            isEditable
            icon={icon}
            isEdit={isEdit}
          />
        );
      default:
        return (
          <Typography variant="body2" color="textSecondary">
            {value as string}
          </Typography>
        );
    }
  };

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        p: 1,
        borderRadius: 2,
        backgroundColor: 'background.default',
        border: '1px solid',
        borderColor: 'divider',
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          backgroundColor: (theme) => (theme.palette.mode === 'light' ? 'grey.50' : 'grey.800'),
          // borderColor: 'primary.light',
          boxShadow: 1,
          width: '100%',
        },
      }}
    >
      {loader ? (
        <Stack spacing={1} sx={{ width: '100%', p: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Skeleton variant="circular" width={40} height={40} />
            <Box sx={{ width: '100%' }}>
              <Skeleton variant="text" width="30%" height={20} />
              <Skeleton variant="rectangular" width="100%" height={40} sx={{ mt: 1 }} />
            </Box>
          </Box>
        </Stack>
      ) : (
        <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
          {(name !== 'description' || icon) && (
            <Tooltip title={t(label)} arrow placement="bottom">
              <IconButton>
                <Iconify icon={icon} width={20} />
              </IconButton>
            </Tooltip>
          )}
          {renderEditField()}
        </Box>
      )}
    </Box>
  );
};
