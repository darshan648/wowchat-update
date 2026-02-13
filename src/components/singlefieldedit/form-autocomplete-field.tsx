import type { Theme } from '@mui/material/styles';

import React, { useRef, useEffect } from 'react';

import Link from '@mui/material/Link';
import { useTheme } from '@mui/material/styles';
import {
  Box,
  Chip,
  Avatar,
  Tooltip,
  Typography,
  ListItemText,
  InputAdornment,
} from '@mui/material';

import { RouterLink } from 'src/routes/components';

import { useTranslate } from 'src/locales';
import { truncateText } from 'src/pages/chat/utils/text-formatting';
import { useGetContactList } from 'src/pages/tickets/hooks/useGetContactList';
import { useGetAssigneeList } from 'src/pages/tickets/hooks/useGetAssigneeList';

import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';

import { SearchNotFound } from '../search-not-found';
import { useEditableField } from './hooks/use-editable-field';
import { getCommonInputStyles } from './field-style-constants';
import { RenderEndAdornment } from './components/render-end-adornment';

interface Recipient {
  id: string;
  name: string;
  avatarUrl?: string;
}

interface FormAutoCompleteFieldProps {
  name: string;
  label?: string;
  defaultValue?: { assignedId: string; assignedType: string } | string;
  isOptionEqualToValue: (option: Recipient, value: Recipient) => boolean;
  isDisabled?: boolean;
  isMandatory?: boolean;
  isEditable?: boolean;
  handleOnSubmit: any;
  size?: 'small' | 'medium';
  resolver?: any;
  isLink?: any;
  rcdType?: string;
}

export const FormAutoCompleteField: React.FC<FormAutoCompleteFieldProps> = (props) => {
  const {
    label = '',
    name,
    defaultValue,
    isDisabled = false,
    isOptionEqualToValue,
    isMandatory = false,
    isEditable = true,
    handleOnSubmit = () => {},
    size = 'small',
    resolver,
    isLink = null,
    rcdType = '',
  } = props;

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
        const value = data[name];
        const hasId = typeof value === 'object' && value !== null && 'id' in value;

        // Check if value is same as default
        if (
          hasId &&
          typeof defaultValue === 'object' &&
          defaultValue !== null &&
          'assignedId' in defaultValue
        ) {
          if (value.id === defaultValue.assignedId) return true;
        } else if (hasId && typeof defaultValue === 'string') {
          if (value.id === defaultValue) return true;
        } else if (!hasId && value === defaultValue) {
          return true;
        }

        const updatedData = () => {
          if (hasId) {
            if (name === 'contactId_singleField') {
              return { contactId: value.id };
            } else if (name === 'assignedId') {
              return {
                assignedId: value.id,
                assignedType: (value as any).isUser ? 'USER' : 'TEAM',
              };
            } else if (name === 'companyId_singleField') {
              return { companyId: value.id };
            }
          }
          return { [name]: value };
        };

        const isFieldIncluded = [
          'assignedId',
          'contactId_singleField',
          'companyId_singleField',
        ].includes(name);
        return handleOnSubmit(isFieldIncluded ? updatedData() : data);
      },
      validateEmpty: (value) => !value || (typeof value === 'object' && !value.id),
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
    selectedAssigneeDtl,
    handleResetSelectedAssignee: resetAssigneeHandler,
  } = useGetAssigneeList({
    singleFieldAssigee:
      name === 'assignedId'
        ? (defaultValue as { assignedId: string; assignedType: string } | undefined)
        : undefined,
    setValue,
  });

  const {
    _recordList: contactOptions,
    searchValue: contactSearchValue,
    open: contactOpen,
    isFetching: contactIsFetching,
    listScrollHandler: contactListScrollHandler,
    searchValueHandler: contactSearchValueHandler,
    openListHandler: contactOpenListHandler,
    closeListHandler: contactCloseListHandler,
    selectedRecordHandler,
    selectedRecordDtl,
    handleResetSelectedAssignee: resetContactHandler,
  } = useGetContactList({
    singleFieldValue:
      name === 'contactId_singleField' || name === 'companyId_singleField'
        ? (defaultValue as string | undefined)
        : undefined,
    setValue,
    rcdType: rcdType ?? 'CONTACT',
  });

  const fieldHookProps = {
    contactId_singleField: {
      options: contactOptions,
      searchValue: contactSearchValue,
      open: contactOpen,
      isFetching: contactIsFetching,
      listScrollHandler: contactListScrollHandler,
      searchValueHandler: contactSearchValueHandler,
      openListHandler: contactOpenListHandler,
      closeListHandler: contactCloseListHandler,
      selectedRecordHandler,
      selectedRecordDtl,
    },
    companyId_singleField: {
      options: contactOptions,
      searchValue: contactSearchValue,
      open: contactOpen,
      isFetching: contactIsFetching,
      listScrollHandler: contactListScrollHandler,
      searchValueHandler: contactSearchValueHandler,
      openListHandler: contactOpenListHandler,
      closeListHandler: contactCloseListHandler,
      selectedRecordHandler,
      selectedRecordDtl,
    },
    assignedId: {
      options: assigneeOptions,
      searchValue,
      open,
      isFetching,
      listScrollHandler,
      searchValueHandler,
      openListHandler,
      closeListHandler,
      selectedRecordHandler: selectedAssigneeHandler,
      selectedRecordDtl: selectedAssigneeDtl,
    },
  };

  const fieldHookData =
    fieldHookProps[name as 'assignedId' | 'contactId_singleField' | 'companyId_singleField'];

  const handleClose = () => {
    handleClickClose();
    if (name === 'assignedId') {
      resetAssigneeHandler(defaultValue as { assignedId: string; assignedType: string });
    } else if (name === 'contactId_singleField' || name === 'companyId_singleField') {
      resetContactHandler(
        defaultValue as string,
        name === 'contactId_singleField' ? 'CONTACT' : 'ACCOUNT'
      );
    }
    fieldHookData?.searchValueHandler('');
    fieldHookData?.closeListHandler();
  };

  useEffect(() => {
    fieldHookData.selectedRecordHandler(watchAssignedId);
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

  const primaryText = (assignee: any) =>
    assignee.name && assignee.name.length > 20 ? (
      <Tooltip title={assignee.name}>
        <Typography component="span" sx={{ fontSize: 'inherit', fontWeight: 'inherit' }}>
          {truncateText(assignee.name, 20)}
        </Typography>
      </Tooltip>
    ) : (
      assignee.name
    );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Box
        sx={{
          position: 'relative',
          '&:hover .edit-icon-button': {
            display: 'inline-flex',
          },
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
              // Mobile: Column, Desktop: Row
              flexDirection: { xs: 'column', sm: 'row' },
              // Mobile: Right align buttons, Desktop: Center vertically
              alignItems: { xs: 'flex-end', sm: 'center' },
              justifyContent: 'space-between',
              gap: { xs: 1, sm: 0 },
            }}
          >
            <Box sx={{ width: '100%' }}>
              {fieldHookData?.selectedRecordDtl?.id ? (
                <Link
                  component={RouterLink}
                  href={isLink(fieldHookData?.selectedRecordDtl?.id ?? '')}
                  color="primary"
                  sx={{
                    cursor: 'pointer',
                    fontSize: '0.925rem',
                    fontWeight: theme.typography.fontWeightMedium,
                    textDecoration: 'none',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  {fieldHookData.selectedRecordDtl?.name}
                </Link>
              ) : (
                <Typography
                  sx={{
                    color: 'text.disabled',
                    fontSize: '0.925rem',
                    fontStyle: 'italic',
                  }}
                >
                  {label}
                </Typography>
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
              // Mobile: Right align buttons, Desktop: Center vertically
              alignItems: { xs: 'flex-end', sm: 'center' },
            }}
          >
            <Field.Autocomplete
              clearIcon={null}
              name={name}
              popupIcon={null}
              size={size}
              options={fieldHookData.options ?? []}
              open={fieldHookData.open}
              onOpen={fieldHookData.openListHandler}
              onClose={fieldHookData.closeListHandler}
              loading={fieldHookData.isFetching}
              onInputChange={(e, newVal, reason) => {
                if (reason === 'input') fieldHookData.searchValueHandler(newVal);
              }}
              getOptionLabel={(option) => option?.name ?? ''}
              isOptionEqualToValue={isOptionEqualToValue}
              noOptionsText={<SearchNotFound query={fieldHookData.searchValue} />}
              placeholder={label}
              fullWidth
              disabled={isDisabled || !isEditing}
              filterOptions={(x) => x}
              slotProps={{
                listbox: {
                  ref: listboxRef,
                  onScroll: fieldHookData.listScrollHandler,
                },
                textfield: {
                  slotProps: {
                    inputLabel: { shrink: true },
                  },
                },
              }}
              sx={() => ({
                ...(getCommonInputStyles(theme, isEditing) as object),
                '& .MuiOutlinedInput-root': {
                  ...(getCommonInputStyles(theme, isEditing) as any)['& .MuiOutlinedInput-root'],
                  '& .MuiInputBase-input': {
                    ...(getCommonInputStyles(theme, isEditing) as any)['& .MuiOutlinedInput-root'][
                      '& .MuiInputBase-input'
                    ],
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
                },
              })}
              renderOption={(optionProps, option, { selected }) => (
                <li {...optionProps} key={option.id}>
                  <Box
                    sx={{
                      mr: 1,
                      width: 32,
                      height: 32,
                      overflow: 'hidden',
                      borderRadius: '50%',
                      position: 'relative',
                    }}
                  >
                    <Avatar
                      alt={option.name}
                      src={option.ProfileURL ?? ''}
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
                    primary={primaryText(option)}
                    secondary={
                      typeof option.isUser === 'boolean'
                        ? option.isUser
                          ? t('USER')
                          : t('TEAM')
                        : undefined
                    }
                    sx={{ flex: 1, pr: 1 }}
                    slotProps={{
                      secondary: { sx: { typography: 'caption', color: 'text.disabled' } },
                    }}
                  />
                </li>
              )}
              renderTags={(selected, getTagProps) =>
                selected.map((option, index) => (
                  <Chip
                    {...getTagProps({ index })}
                    key={option.id}
                    label={option.name}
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
