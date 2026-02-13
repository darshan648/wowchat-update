import type { RootState } from 'src/redux/store';

import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { useBoolean } from 'minimal-shared/hooks';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import { Button, Tooltip, MenuItem, IconButton, Typography, InputAdornment } from '@mui/material';

import { _userStatus } from 'src/utils/constants';
import validationSchema from 'src/utils/validationSchema';
import { convertUTCToLocal } from 'src/utils/format-time';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { setLoginApiData } from 'src/pages/auth/slice/authSlice';
import { DetailsLayout } from 'src/layouts/details/Details-layout';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useCallContext } from 'src/pages/chat/channel/call/hooks/use-call-context';
import {
  useUpdateUserDtlMutation,
  useGetUserRolesListMutation,
  useFilterUserDetailMutation,
} from 'src/pages/setting/components/users/slice/userApi';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';
import { LoadingScreen } from 'src/components/loading-screen';
import { FormImgUploadField } from 'src/components/singlefieldedit/form-image-upload-field';

export const languageDropdown = [
  { value: 'en', label: 'English' },
  { value: 'fr', label: 'French' },
  { value: 'vi', label: 'Vietnamese' },
  { value: 'cn', label: 'Chinese' },
  { value: 'ar', label: 'Arabic' },
  { value: 'he', label: 'Israel' },
];

interface props {
  currentUser: any;
  isLoading: boolean;
}

export function UserDetailsForm({ currentUser, isLoading }: props) {
  const { t } = useTranslate('translation');
  const [profileUrl, setProfileUrl] = useState('');
  const loginApiData = useAppSelector((state: RootState) => state.auth.loginApiData);
  const [userProfileDetails, setUserProfileDetails] = useState<any>(null);

  const { reconnectSIP } = useCallContext();

  const [updateUserDtl, { isLoading: isUpdating }] = useUpdateUserDtlMutation();
  const [getMediaUrl, { isLoading: isGettingMedia }] = useGetMediaUrlMutation();
  const [getUserRolesList] = useGetUserRolesListMutation();
  const [filterUserList] = useFilterUserDetailMutation();

  interface Role {
    id: string;
    name: string;
    parentId?: string;
  }
  const [roles, setRoles] = useState<Role[]>([]);
  const [reportUserList, setReportUserList] = useState<any>([]);

  const showPassword = useBoolean();

  const dispatch = useDispatch();

  type NewUserSchemaType = {
    firstName: string;
    lastName: string;
    extNumber: string;
    userExtId: string;
    userExtPassword: string;
    email: string;
    roleId: string;
    reportTo: string;
    status: string;
  };

  const fldList = [
    { name: 'firstName', required: true },
    { name: 'lastName', required: true },
    { name: 'extNumber', required: false },
    { name: 'userExtId', required: false },
    { name: 'userExtPassword', required: false },
    { name: 'email', required: false },
    { name: 'roleId', required: true },
    { name: 'status', required: true },
    { name: 'reportTo', required: false },
  ];

  const NewUserSchema = validationSchema(fldList, t);

  const defaultValues: NewUserSchemaType = {
    firstName: '',
    lastName: '',
    email: '',
    extNumber: '',
    userExtId: '',
    userExtPassword: '',
    roleId: '',
    reportTo: '',
    status: '',
  };

  const methods = useForm<NewUserSchemaType>({
    mode: 'onSubmit',
    resolver: zodResolver(NewUserSchema),
    defaultValues,
  });

  const { handleSubmit, setValue, reset } = methods;

  function convertNullToString(obj: any) {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [key, value === '' ? null : value])
    );
  }

  const onSubmit = handleSubmit(async (data) => {
    try {
      const id = currentUser && 'id' in currentUser ? currentUser.id : '';
      const response = await updateUserDtl({
        updates: convertNullToString(data),
        id,
      });

      if (response?.data && response?.data?.success) {
        setUserProfileDetails((prev: any) => ({
          ...prev,
          ...data,
        }));

        if (
          loginApiData &&
          currentUser &&
          'id' in loginApiData &&
          currentUser?.id === loginApiData?.id
        ) {
          dispatch(
            setLoginApiData({
              ...loginApiData,
              firstName: data.firstName,
              lastName: data.lastName,
              userExtId: data.userExtId ?? '',
              userExtPassword: data.userExtPassword ?? '',
              extNumber: data.extNumber ?? '',
            })
          );
        }

        if (
          data.userExtPassword &&
          data.userExtId &&
          loginApiData &&
          (('useExtpassword' in loginApiData &&
            data.userExtPassword !== loginApiData.useExtpassword) ||
            ('userExtId' in loginApiData && data.userExtId !== loginApiData.userExtId))
        ) {
          reconnectSIP();
        }

        toast.success(t('USER_PROFILE_UPDATED_SUCCESSFULLY'));
      } else if (
        response?.error &&
        typeof response.error === 'object' &&
        'data' in response.error &&
        ['extNumber already exists', 'userExtId already exists']?.includes(
          (response.error as any)?.data?.message
        )
      ) {
        toast.error(t('PBX_DETAILS_ARE_ALREADY_REGISTERED'));

        if (userProfileDetails) {
          reset({
            firstName: userProfileDetails.firstName || '',
            lastName: userProfileDetails.lastName || '',
            email: userProfileDetails.email || '',
            extNumber: userProfileDetails.extNumber || '',
            userExtId: userProfileDetails.userExtId || '',
            userExtPassword: userProfileDetails.userExtPassword || '',
            status: userProfileDetails.status || '',
            roleId: userProfileDetails.roleId || '',
          });
        }
      } else {
        toast.error(t('USER_PROFILE_UPDATION_FAILED'));
      }
    } catch (error) {
      console.error('Error in file upload process:', error);
      toast.error(t('USER_PROFILE_UPDATION_FAILED'));
    }
  });

  function getParentRoles(roleId: string, rolesList: any[]): any[] {
    const roleMap = new Map<string, any>();
    rolesList.forEach((role) => {
      roleMap.set(role.id, role);
    });

    const parentRoles = [];
    let current = roleMap.get(roleId);

    while (current && current.parentId) {
      const parent = roleMap.get(current.parentId);
      if (parent) {
        parentRoles.push(parent);
        current = parent;
      } else {
        break;
      }
    }

    return parentRoles;
  }

  const handleSelectedRole = async ({
    id,
    currentReportToId,
  }: {
    name: string;
    id: string;
    currentReportToId?: string;
  }) => {
    try {
      const roleFilter = getParentRoles(id, roles);
      const roleArray = roleFilter.map((data: { name: string }) => data.name);

      if (roleArray.length === 0) {
        setReportUserList([]);
        setValue('reportTo', '');
        return;
      }

      const payload = {
        filters: [
          {
            fieldname: 'roles.name',
            filterType: 'in',
            value: roleArray,
          },
        ],
      };

      const res = await filterUserList(payload).unwrap();

      const updatedReportUserList = res.list.filter(
        (user: any) => user.email !== currentUser?.email
      );

      setReportUserList(updatedReportUserList ?? []);

      // Check if the current reportTo ID exists in the new list
      const isCurrentReportToAvailable = updatedReportUserList.some(
        (user: any) => user.id === currentReportToId
      );

      if (currentReportToId && isCurrentReportToAvailable) {
        setValue('reportTo', currentReportToId);
      } else {
        setValue('reportTo', updatedReportUserList[0]?.id ?? '');
      }
    } catch (err) {
      console.error('Filter error:', err);
      setReportUserList([]);
    }
  };

  const handleRoleList = async () => {
    await getUserRolesList({})
      .unwrap()
      .then((reponse: any) => {
        setRoles(reponse.list);
      });
  };

  const handleSelectOption = useCallback(
    (option: string, fld: any) => {
      if (fld === 'roleId') {
        handleSelectedRole({ name: fld, id: option });
      }

      setValue(fld, option);
    },
    [handleSelectedRole, setValue]
  );

  useEffect(() => {
    const fetchProfileData = async () => {
      if (currentUser) {
        if (currentUser.ProfileURL) {
          setProfileUrl(currentUser.ProfileURL);
        }

        handleRoleList();
        setUserProfileDetails(currentUser);
        setValue('firstName', currentUser.firstName);
        setValue('lastName', currentUser.lastName);
        setValue('email', currentUser.email);
        setValue('extNumber', currentUser.extNumber);
        setValue('userExtId', currentUser.userExtId);
        setValue('userExtPassword', currentUser.userExtPassword);
        setValue('roleId', currentUser.roles[0]?.id);
        setValue('status', currentUser.status);
      }
    };

    fetchProfileData();

    return () => {
      setUserProfileDetails(null);
    };
  }, [currentUser]);

  useEffect(() => {
    if (roles.length > 0 && currentUser.reportTo && currentUser.roles[0]?.id) {
      // currentUser.reportTo is an object based on the JSON provided, so we access .id
      // but we handle checks just in case it's a string or object
      const reportToId =
        typeof currentUser.reportTo === 'object' ? currentUser.reportTo.id : currentUser.reportTo;

      handleSelectedRole({
        name: 'roleId',
        id: currentUser.roles[0]?.id,
        currentReportToId: reportToId,
      });
    }
  }, [currentUser, roles]);

  const handleProfileImgSubmit = async (singleFielddata: any) => {
    try {
      const id = currentUser && 'id' in currentUser ? currentUser.id : '';
      const response = await updateUserDtl({
        id,
        updates: { ProfileURL: singleFielddata.ProfileURL },
      });

      if (response.data.success) {
        const { data: uploadFileUrl } = await getMediaUrl({ fileName: singleFielddata.ProfileURL });
        setProfileUrl(singleFielddata.ProfileURL ? uploadFileUrl || '' : '');
        if (
          loginApiData &&
          currentUser &&
          'id' in loginApiData &&
          currentUser?.id === loginApiData?.id
        ) {
          dispatch(setLoginApiData({ ...loginApiData, ProfileURL: singleFielddata.ProfileURL }));
        }
      }

      toast.success(t('USER_PROFILE_UPDATED_SUCCESSFULLY'));
    } catch (error) {
      console.error('Error in file upload process:', error);
      toast.error(t('USER_PROFILE_UPDATION_FAILED'));
    }
  };

  const isAnyLoading = isLoading || isUpdating;
  if (isAnyLoading) return <LoadingScreen />;

  return (
    <DetailsLayout
      left={
        <Card sx={{ py: 4, px: 3, borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }}>
          {userProfileDetails && (
            <Label
              color={
                (userProfileDetails.status === 'active'.toLocaleUpperCase() && 'success') ||
                (userProfileDetails.status === 'inactive'.toLocaleUpperCase() && 'error') ||
                'warning'
              }
              sx={{
                position: 'absolute',
                top: 16,
                right: 16,
                fontSize: '0.75rem',
                fontWeight: 600,
                borderRadius: 1,
              }}
            >
              {userProfileDetails.status}
            </Label>
          )}

          {/* Profile Section - HubSpot Style */}
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 3 }}>
            <FormImgUploadField
              isEditable
              label="ProfileURL"
              name="ProfileURL"
              defaultValue={profileUrl}
              handleOnSubmit={handleProfileImgSubmit}
              inUserProfile
              t={t}
            />

            {userProfileDetails && (
              <Box sx={{ textAlign: 'center', mt: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                  {userProfileDetails.firstName} {userProfileDetails.lastName}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  {userProfileDetails.email}
                </Typography>
              </Box>
            )}
          </Box>

          {/* User Info Cards - HubSpot Style */}
          <Stack spacing={2}>
            <Card sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}
              >
                {t('ACCOUNT_INFO')}
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  py: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {t('EMAIL_VERIFIED')}
                </Typography>
                {userProfileDetails && (
                  <Label
                    color={userProfileDetails.isEmailVerified ? 'success' : 'error'}
                    sx={{
                      fontSize: '0.7rem',
                      fontWeight: 600,
                      px: 1,
                      py: 0.5,
                    }}
                  >
                    {userProfileDetails.isEmailVerified ? t('VERIFIED') : t('NOT_VERIFIED')}
                  </Label>
                )}
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  py: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {t('CREATED_ON')}
                </Typography>
                {userProfileDetails && (
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {userProfileDetails.createdAt
                      ? convertUTCToLocal(userProfileDetails.createdAt).date
                      : ''}
                  </Typography>
                )}
              </Box>
            </Card>

            {/* Additional HubSpot-style info card */}
            <Card sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}
              >
                {t('USER_ROLE')}
              </Typography>
              {userProfileDetails && (
                <Typography variant="body2" color="text.secondary">
                  {roles.find((role: any) => role.id === userProfileDetails.roles[0]?.id)?.name ||
                    t('NO_ROLE_ASSIGNED')}
                </Typography>
              )}
            </Card>
          </Stack>
        </Card>
      }
      right={
        <Form methods={methods} onSubmit={onSubmit}>
          <Card sx={{ p: 3, borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: 'text.primary' }}>
              {t('PROFILE_SETTINGS')}
            </Typography>

            <Box
              sx={{
                rowGap: 2,
                columnGap: 2,
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(1, 1fr)',
                  sm: 'repeat(2, 1fr)',
                },
              }}
            >
              {/* Personal Information Section */}
              <Field.Text
                name="firstName"
                label={t('FIRST_NAME')}
                slotProps={{
                  input: {
                    sx: { borderRadius: 1 },
                  },
                }}
              />
              <Field.Text
                name="lastName"
                label={t('LAST_NAME')}
                slotProps={{
                  input: {
                    sx: { borderRadius: 1 },
                  },
                }}
              />

              <Field.Text
                name="email"
                label={t('EMAIL_ADDRESS')}
                disabled
                slotProps={{
                  input: {
                    sx: {
                      borderRadius: 1,
                      backgroundColor: 'action.disabledBackground',
                    },
                  },
                }}
              />

              {/* PBX Settings Section */}
              <Box sx={{ gridColumn: '1 / -1' }}>
                <Typography
                  variant="subtitle1"
                  sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}
                >
                  {t('PBX_SETTINGS')}
                </Typography>
              </Box>

              <Field.Text
                name="extNumber"
                label={t('EXT_NUMBER')}
                slotProps={{
                  input: {
                    sx: { borderRadius: 1 },
                  },
                }}
              />

              <Field.Text
                name="userExtId"
                label={t('PBX_USER_EXT')}
                autoComplete="off"
                slotProps={{
                  htmlInput: { autoComplete: 'off' },
                  input: {
                    sx: { borderRadius: 1 },
                  },
                }}
              />

              <Field.Text
                name="userExtPassword"
                label={t('USER_EXT_PWD')}
                placeholder={t('USER_EXT_PWD')}
                type={showPassword.value ? 'text' : 'password'}
                autoComplete="off"
                slotProps={{
                  inputLabel: { shrink: true },
                  input: {
                    sx: { borderRadius: 1 },
                    inputProps: {
                      autoComplete: 'new-password',
                    },
                    endAdornment: (
                      <InputAdornment position="end">
                        <Tooltip
                          title={
                            showPassword.value ? `${t('HIDE_PASSWORD')}` : `${t('SHOW_PASSWORD')}`
                          }
                        >
                          <IconButton onClick={showPassword.onToggle} edge="end" size="small">
                            <Iconify
                              icon={showPassword.value ? 'solar:eye-bold' : 'solar:eye-closed-bold'}
                              width={20}
                            />
                          </IconButton>
                        </Tooltip>
                      </InputAdornment>
                    ),
                  },
                  htmlInput: { autoComplete: 'off' },
                }}
              />

              {/* Role & Reporting Section */}
              <Box sx={{ gridColumn: '1 / -1' }}>
                <Typography
                  variant="subtitle1"
                  sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}
                >
                  {t('ROLE_AND_REPORTING')}
                </Typography>
              </Box>

              <Field.Select
                name="roleId"
                label={t('ROLE')}
                slotProps={{
                  inputLabel: { shrink: true },
                  select: {
                    sx: { borderRadius: 1 },
                  },
                }}
              >
                {roles.map((role: any) => (
                  <MenuItem
                    key={role.id}
                    value={role.id}
                    onClick={() => handleSelectOption(role.id, 'roleId')}
                  >
                    {role.name}
                  </MenuItem>
                ))}
              </Field.Select>

              <Field.Select
                name="reportTo"
                label={t('REPORTING_TO')}
                slotProps={{
                  inputLabel: { shrink: true },
                  select: {
                    sx: { borderRadius: 1 },
                  },
                }}
              >
                {reportUserList?.length > 0 ? (
                  reportUserList.map((user: any) => (
                    <MenuItem
                      key={user.id}
                      value={user.id}
                      onClick={() => handleSelectOption(user.id, 'reportTo')}
                    >
                      {user.firstName || user.email || 'Unnamed User'}
                    </MenuItem>
                  ))
                ) : (
                  <MenuItem disabled key="" value="">
                    {t('NO_USER_FOUND')}
                  </MenuItem>
                )}
              </Field.Select>

              <Field.Select
                name="status"
                label={t('STATUS')}
                slotProps={{
                  inputLabel: { shrink: true },
                  select: {
                    sx: { borderRadius: 1 },
                  },
                }}
              >
                {_userStatus.map((status, index) => (
                  <MenuItem key={index} value={status}>
                    {t(status)}
                  </MenuItem>
                ))}
              </Field.Select>
            </Box>

            <Stack sx={{ mt: 4, alignItems: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                sx={{
                  borderRadius: 1,
                  px: 4,
                  py: 1,
                  fontWeight: 600,
                  textTransform: 'none',
                }}
              >
                {t('SAVE_CHANGES')}
              </Button>
            </Stack>
          </Card>
        </Form>
      }
    />
  );
}
