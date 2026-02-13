import { useEffect, useCallback } from 'react';
import { useFormContext } from 'react-hook-form';

import { Box, Button, MenuItem } from '@mui/material';

import { _userStatus } from 'src/utils/constants';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';
import { Field } from 'src/components/hook-form';

// ----------------------------------------------------------------------

type InviteUserFormItemProps = {
  onRemoveItem: () => void;
  fieldNames: any;
  selectedUser: any;
  roles: any;
  handleSelectedRole: ({ name, id }: { name: string; id: string }) => void;
  reportUserList: any;
  indexVal: number;
  handleScroll: (event: React.UIEvent<HTMLElement>, index: number, roleId: string) => void;
  selectedUserVal: any;
};

export const InviteUserFormItem = ({
  onRemoveItem,
  fieldNames,
  selectedUser,
  roles,
  handleSelectedRole,
  reportUserList,
  indexVal,
  handleScroll,
  selectedUserVal,
}: InviteUserFormItemProps) => {
  const { setValue, getValues } = useFormContext();
  const { t } = useTranslate('translation');

  const getRoleId = () => getValues(`newUsers[${indexVal}].roleId`);

  const handleSelectOption = useCallback(
    (option: string, fld: string) => {
      const setFieldName =
        fld === 'roleId'
          ? fieldNames.roleId
          : fld === 'reportTo'
            ? fieldNames.reportTo
            : fieldNames.status;

      if (fld === 'roleId') {
        handleSelectedRole({ name: setFieldName, id: option });
      }

      setValue(setFieldName, option);
    },
    [fieldNames, handleSelectedRole, setValue]
  );

  // Automatically set first reportTo user when list changes
  useEffect(() => {
    const userList = reportUserList?.[indexVal] || [];

    const currentValue = getValues(fieldNames.reportTo);
    const currentRoleIdValue = getValues(fieldNames.roleId);
    const selectedReportTo = selectedUserVal?.reportTo;
    const selectedRoleId = selectedUserVal?.roleId;

    const isCurrentValid = userList.some((user: { id: any }) => user.id === currentValue);
    const isSelectedReportToValid = userList.some(
      (user: { id: any }) => user.id === selectedReportTo
    );

    if (!isCurrentValid) {
      if (isSelectedReportToValid) {
        setValue(fieldNames.reportTo, selectedReportTo);
      } else if (userList.length > 0) {
        setValue(fieldNames.reportTo, userList[0].id);
      } else {
        setValue(fieldNames.reportTo, '');
      }
    }

    // If role changed, reset to first valid reportTo
    if (currentRoleIdValue && selectedRoleId && currentRoleIdValue !== selectedRoleId) {
      const fallback = userList[0]?.id || '';
      setValue(fieldNames.reportTo, fallback);
    }
  }, [
    reportUserList,
    indexVal,
    fieldNames.reportTo,
    fieldNames.roleId,
    setValue,
    getValues,
    selectedUserVal,
  ]);

  return (
    <Box
      sx={{
        gap: 2,
        width: 1,
        display: 'flex',
        alignItems: 'right',
        flexDirection: { xs: 'column', md: 'column' },
      }}
    >
      <Field.Text
        name={fieldNames.email}
        label={t('EMAIL_ADDRESS')}
        placeholder={t('ENTER_USER_EMAIL')}
        slotProps={{ inputLabel: { shrink: true } }}
        disabled={selectedUser}
      />

      <Field.Select
        name={fieldNames.roleId}
        label={t('ROLE')}
        slotProps={{ inputLabel: { shrink: true } }}
      >
        {roles.map((role: any) => (
          <MenuItem
            key={role.id}
            value={role.id}
            onClick={() => handleSelectOption(role.id, 'roleId')}
          >
            {t(role.name.toUpperCase())}
          </MenuItem>
        ))}
      </Field.Select>

      <Field.Select
        name={fieldNames.reportTo}
        label={t('REPORTING_TO')}
        slotProps={{
          inputLabel: { shrink: true },
          select: {
            MenuProps: {
              PaperProps: {
                style: { maxHeight: 240, overflowY: 'auto' },
                onScroll: (event: React.UIEvent<HTMLElement>) => {
                  handleScroll(event, indexVal, getRoleId());
                },
              },
            },
          },
        }}
      >
        {reportUserList?.[indexVal]?.length > 0 ? (
          reportUserList[indexVal].map((user: any) => (
            <MenuItem
              key={user.id}
              value={user.id}
              onClick={() => handleSelectOption(user.id, 'reportTo')}
            >
              {user.firstName || user.lastName
                ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim()
                : (user.email ?? '')}
            </MenuItem>
          ))
        ) : (
          <MenuItem disabled key="" value="">
            {t('NO_USER_FOUND')}
          </MenuItem>
        )}
      </Field.Select>

      {selectedUser && (
        <Field.Select
          name={fieldNames.status}
          label={t('STATUS')}
          slotProps={{ inputLabel: { shrink: true } }}
        >
          {_userStatus.map((status, index) => (
            <MenuItem
              key={index}
              value={status}
              onClick={() => handleSelectOption(status, 'status')}
            >
              {t(status)}
            </MenuItem>
          ))}
        </Field.Select>
      )}

      {!selectedUser && (
        <Button
          color="error"
          disabled={fieldNames.email === 'newUsers[0].email'}
          startIcon={<Iconify icon="solar:trash-bin-trash-bold" />}
          sx={{ flexShrink: 0 }}
          onClick={onRemoveItem}
        />
      )}
    </Box>
  );
};
