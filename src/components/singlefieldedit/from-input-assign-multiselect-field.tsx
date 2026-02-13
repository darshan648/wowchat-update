import type { Theme } from '@mui/material/styles';

import React, { useRef, useEffect } from 'react';

import { useTheme } from '@mui/material/styles';
import {
  Box,
  Chip,
  Link,
  Avatar,
  Tooltip,
  Typography,
  ListItemText,
  InputAdornment,
  CircularProgress,
} from '@mui/material';

import { useTranslate } from 'src/locales';
import { truncateText } from 'src/pages/chat/utils/text-formatting';
import { useGetAssigneeList } from 'src/pages/tickets/hooks/useGetAssigneeList';

import { Form, Field } from 'src/components/hook-form';

import { Iconify } from '../iconify';
import { SearchNotFound } from '../search-not-found';
import { useEditableField } from './hooks/use-editable-field';
import { getCommonInputStyles } from './field-style-constants';
import { RenderEndAdornment } from './components/render-end-adornment';

interface Recipient {
  id: string;
  name: string;
  avatarUrl?: string;
  isUser?: boolean;
  assignedType?: any;
}

interface FormAssignFieldProps {
  name: string;
  label?: string;
  defaultValue?: Recipient[];
  isOptionEqualToValue: (option: Recipient, value: Recipient) => boolean;
  isDisabled?: boolean;
  isMandatory?: boolean;
  isEditable?: boolean;
  handleOnSubmit: any;
  size?: 'small' | 'medium';
  resolver?: any;
  isLink?: ((id: string) => string) | boolean;
}

export const FormAssignField: React.FC<FormAssignFieldProps> = ({
  label = '',
  name,
  defaultValue = [],
  isDisabled = false,
  isOptionEqualToValue,
  isMandatory = false,
  isEditable = true,
  handleOnSubmit,
  size = 'small',
  resolver,
  isLink,
}) => {
  const theme = useTheme<Theme>();
  const { t } = useTranslate('translation');
  const listboxRef = useRef<HTMLUListElement | null>(null);

  const { methods, isEditing, canEdit, onSubmit, handleClickEdit, handleClickClose } =
    useEditableField({
      name,
      label,
      defaultValue,
      isDisabled,
      isMandatory,
      isEditable,
      resolver,
      handleOnSubmit: async (data) => {
        const newValue = data[name];
        const newValueArray = Array.isArray(newValue) ? newValue : newValue ? [newValue] : [];

        const defaultIds = Array.isArray(defaultValue)
          ? defaultValue.map((item: any) => item.id).sort()
          : [];
        const valueIds = newValueArray.map((item: any) => item.id).sort();
        const isSame =
          defaultIds.length === valueIds.length &&
          defaultIds.every((id: any, idx: number) => id === valueIds[idx]);

        if (isSame) return true;

        const assignedUserIds =
          newValueArray?.filter((u: any) => u.assignedType === 'USER').map((u: any) => u.id) ?? [];
        const assignedTeamIds =
          newValueArray?.filter((u: any) => u.assignedType === 'TEAM').map((u: any) => u.id) ?? [];
        const assignedTypes: ('USER' | 'TEAM')[] = [];
        if (assignedUserIds.length) assignedTypes.push('USER');
        if (assignedTeamIds.length) assignedTypes.push('TEAM');

        const assignedPayload = {
          assignedType: assignedTypes,
          assignedUser: assignedUserIds,
          assignedTeam: assignedTeamIds,
        };

        return handleOnSubmit?.(assignedPayload);
      },
      validateEmpty: (value) => !Array.isArray(value) || value.length === 0,
    });

  const { setValue, watch } = methods;
  const watchAssignedId = watch(name);

  const {
    _recordList: assigneeOptions,
    searchValue,
    open,
    isFetching,
    listScrollHandler,
    searchValueHandler,
    openListHandler,
    closeListHandler,
    selectedAssigneeHandler,
    handleResetSelectedAssignee: resetAssigneeHandler,
  } = useGetAssigneeList({
    multiFieldAssign: defaultValue || undefined,
    setValue: setValue as any,
  });

  const handleClose = () => {
    resetAssigneeHandler(defaultValue);
    searchValueHandler('');
    closeListHandler();
    handleClickClose();
  };

  useEffect(() => {
    setValue(name as any, defaultValue ?? [], { shouldValidate: false, shouldDirty: false });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValue]);

  useEffect(() => {
    selectedAssigneeHandler(watchAssignedId);
  }, [watchAssignedId]);

  const renderEndAdornment = () => (
    <InputAdornment
      position="end"
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <RenderEndAdornment
        name={name}
        canEdit={canEdit}
        isEditing={isEditing}
        handleClickEdit={handleClickEdit}
        handleClickClose={handleClose}
      />
    </InputAdornment>
  );

  const renderName = (option: any, maxLength: number = 10) => {
    const displayText =
      [option?.firstName, option?.lastName].filter(Boolean).join(' ').trim() ||
      option?.name?.trim() ||
      option?.email?.trim() ||
      '';

    if (displayText.length > maxLength) {
      return (
        <Tooltip title={displayText}>
          <Typography component="span" sx={{ fontSize: 'inherit', fontWeight: 'inherit' }}>
            {truncateText(displayText, maxLength)}
          </Typography>
        </Tooltip>
      );
    }
    return displayText;
  };

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Box
        sx={{
          position: 'relative',
          '&:hover .edit-icon-button': { display: 'inline-flex' },
        }}
        onDoubleClick={handleClickEdit}
      >
        {isLink && !isEditing ? (
          <Box
            sx={{
              display: 'flex',
              width: '100%',
              pr: 1,
              pl: 1,
              // Mobile: Column (stack vertical), Desktop: Row (side-by-side)
              flexDirection: { xs: 'column', sm: 'row' },
              // Mobile: Align End (Right), Desktop: Center vertically
              alignItems: { xs: 'flex-end', sm: 'center' },
              justifyContent: 'space-between',
              // Add gap on mobile to separate text from buttons
              gap: { xs: 1, sm: 0 },
            }}
          >
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', width: '100%' }}>
              {Array.isArray(defaultValue) && defaultValue.length > 0 ? (
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                  {defaultValue.map((rec) => (
                    <Link
                      key={rec.id}
                      href={typeof isLink === 'function' ? isLink(rec.id) : '#'}
                      color="inherit"
                      sx={{ cursor: 'pointer' }}
                    >
                      {rec.name}
                    </Link>
                  ))}
                </Box>
              ) : (
                <Typography sx={{ color: 'text.disabled' }}>{label}</Typography>
              )}
            </Box>

            {renderEndAdornment()}
          </Box>
        ) : (
          <Box
            sx={{
              display: 'flex',
              width: '100%',
              gap: 1,
              // Mobile: Column, Desktop: Row
              flexDirection: { xs: 'column', sm: 'row' },
              // Mobile: Align End (Right), Desktop: Center
              alignItems: { xs: 'flex-end', sm: 'center' },
            }}
          >
            <Field.Autocomplete
              name={name}
              label={label}
              limitTags={3}
              popupIcon={null}
              multiple
              disableCloseOnSelect
              placeholder={label}
              options={assigneeOptions}
              open={open}
              onOpen={openListHandler}
              onClose={closeListHandler}
              onInputChange={(e, newVal, reason) => {
                if (reason === 'input') searchValueHandler(newVal);
              }}
              getOptionLabel={(option: Recipient) => option?.name ?? ''}
              isOptionEqualToValue={isOptionEqualToValue}
              disabled={isDisabled || !isEditing}
              noOptionsText={
                isFetching && assigneeOptions.length === 0 ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', p: 2 }}>
                    <CircularProgress size={20} />
                  </Box>
                ) : (
                  <SearchNotFound query={searchValue} />
                )
              }
              filterOptions={(x) => x}
              slotProps={{
                listbox: {
                  ref: listboxRef,
                  onScroll: listScrollHandler,
                  style: { maxHeight: 300, overflow: 'auto' },
                },
                textfield: { slotProps: { inputLabel: { shrink: true } } },
              }}
              disableClearable
              fullWidth
              sx={() => ({
                ...(getCommonInputStyles(theme, isEditing) as object),
                '& .MuiOutlinedInput-root': {
                  ...(getCommonInputStyles(theme, isEditing) as any)['& .MuiOutlinedInput-root'],
                  padding: '0px !important',
                  minHeight: 32,
                  '& .MuiInputBase-input': {
                    ...(getCommonInputStyles(theme, isEditing) as any)['& .MuiOutlinedInput-root'][
                      '& .MuiInputBase-input'
                    ],
                    padding: '0px !important',
                    height: isEditing ? 'auto' : 0,
                    '&::placeholder': { opacity: 0.4, fontStyle: 'italic' },
                  },
                  '&.Mui-disabled': {
                    WebkitTextFillColor: theme.palette.text.primary,
                    color: theme.palette.text.primary,
                    '& .MuiInputBase-input': {
                      color: 'inherit',
                      WebkitTextFillColor: theme.palette.text.primary,
                      cursor: isDisabled ? 'not-allowed' : 'pointer',
                    },
                  },
                  '& .MuiSelect-icon': { display: 'none' },
                  '& .MuiAutocomplete-endAdornment': { display: 'none' },
                },
              })}
              renderOption={(props, option: Recipient, { selected }) => (
                <li {...props} key={option.id}>
                  <Box
                    sx={{ mr: 1, width: 32, height: 32, borderRadius: '50%', position: 'relative' }}
                  >
                    <Avatar
                      alt={option.name}
                      src={option.avatarUrl ?? ''}
                      sx={{ width: 1, height: 1 }}
                    />
                    <Box
                      sx={{
                        top: 0,
                        left: 0,
                        width: 1,
                        height: 1,
                        opacity: selected ? 1 : 0,
                        display: 'flex',
                        position: 'absolute',
                        alignItems: 'center',
                        justifyContent: 'center',
                        bgcolor: theme.palette.grey[900],
                        color: 'primary.main',
                        transition: 'opacity 150ms ease-in-out',
                      }}
                    >
                      <Iconify icon="eva:checkmark-fill" />
                    </Box>
                  </Box>
                  <ListItemText
                    primary={renderName(option)}
                    secondary={
                      option.isUser || option?.assignedType === 'USER' ? t('USER') : t('TEAM')
                    }
                    sx={{ flex: 1, pr: 1 }}
                    slotProps={{
                      secondary: { sx: { typography: 'caption', color: 'text.disabled' } },
                    }}
                  />
                </li>
              )}
              renderTags={(selectedList, getTagProps) =>
                selectedList.map((option: Recipient, index: number) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={option.id}
                    label={renderName(option)}
                    avatar={<Avatar alt={option.name} src={option.avatarUrl} />}
                    size="small"
                    variant="soft"
                  />
                ))
              }
            />
            {renderEndAdornment()}
          </Box>
        )}
      </Box>
    </Form>
  );
};
