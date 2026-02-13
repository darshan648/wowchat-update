import type { RootState } from 'src/redux/store';

import { useForm } from 'react-hook-form';
import { useDispatch } from 'react-redux';
import { useState, useEffect } from 'react';
import { useBoolean } from 'minimal-shared/hooks';
import { zodResolver } from '@hookform/resolvers/zod';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import {
  Tab,
  Chip,
  Tabs,
  Alert,
  Paper,
  Button,
  Tooltip,
  IconButton,
  Typography,
  InputAdornment,
} from '@mui/material';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { setLoginApiData } from 'src/pages/auth/slice/authSlice';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useCallContext } from 'src/pages/chat/channel/call/hooks/use-call-context';
import {
  useGetUserDtlMutation,
  useUpdateUserDtlMutation,
} from 'src/pages/setting/components/users/slice/userApi';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';
import { LoadingScreen } from 'src/components/loading-screen';
import { FormImgUploadField } from 'src/components/singlefieldedit/form-image-upload-field';

import EmailSignatureForm from './email-signature-form';

// Tab panel component
interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`user-profile-tabpanel-${index}`}
      aria-labelledby={`user-profile-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
    </div>
  );
}

export function UserProfileForm() {
  const { t } = useTranslate('translation');
  const [profileUrl, setProfileUrl] = useState('');
  const { reconnectSIP, registered, isConnecting } = useCallContext();
  const loginApiData = useAppSelector((state: RootState) => state.auth.loginApiData);
  const [userProfileDetails, setUserProfileDetails] = useState<any>(null);
  const [getUserDtl, { isLoading }] = useGetUserDtlMutation();
  const [updateUserDtl, { isLoading: isUpdating }] = useUpdateUserDtlMutation();
  const [getMediaUrl, { isLoading: isGettingMedia }] = useGetMediaUrlMutation();

  const showPassword = useBoolean();
  const [hasChanges, setHasChanges] = useState(false);
  const [activeTab, setActiveTab] = useState(0);

  const dispatch = useDispatch();

  type NewUserSchemaType = {
    firstName: string;
    lastName: string;
    extNumber: string;
    userExtId: string;
    userExtPassword: string;
    email: string;
  };

  const fldList = [
    { name: 'firstName', required: true },
    { name: 'lastName', required: true },
    { name: 'extNumber', required: false },
    { name: 'userExtId', required: false },
    { name: 'userExtPassword', required: false },
    { name: 'email', required: false },
  ];

  const NewUserSchema = validationSchema(fldList, t);

  const defaultValues: NewUserSchemaType = {
    firstName: '',
    lastName: '',
    email: '',
    extNumber: '',
    userExtId: '',
    userExtPassword: '',
  };

  const methods = useForm<NewUserSchemaType>({
    mode: 'onChange',
    resolver: zodResolver(NewUserSchema),
    defaultValues,
  });

  const {
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { isDirty },
  } = methods;

  // Watch for form changes
  useEffect(() => {
    setHasChanges(isDirty);
  }, [isDirty]);

  function convertNullToString(obj: any) {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [key, value === '' ? null : value])
    );
  }

  const onSubmit = handleSubmit(async (data) => {
    try {
      const id = loginApiData && 'id' in loginApiData ? loginApiData.id : '';
      const response = await updateUserDtl({
        updates: convertNullToString(data),
        id,
      });

      if (response?.data && response?.data?.success) {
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
        setHasChanges(false);
        toast.success(t('USER_PROFILE_UPDATED_SUCCESSFULLY'));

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
          });
        }
      } else {
        toast.error(t('USER_PROFILE_UPDATION_FAILED'));
      }
    } catch (error) {
      toast.error(t('USER_PROFILE_UPDATION_FAILED'));
    }
  });

  useEffect(() => {
    if (loginApiData) {
      const userId = 'id' in loginApiData ? loginApiData.id : '';
      getUserDtl(userId)
        .unwrap()
        .then(async (res) => {
          if (res.ProfileURL) {
            const { data: uploadFileUrl } = await getMediaUrl({ fileName: res.ProfileURL });
            setProfileUrl(uploadFileUrl || '');
          }
          setUserProfileDetails(res);
          reset({
            firstName: res.firstName,
            lastName: res.lastName,
            email: res.email,
            extNumber: res.extNumber,
            userExtId: res.userExtId,
            userExtPassword: res.userExtPassword,
          });
        });
    }

    return () => {
      setUserProfileDetails(null);
    };
  }, []);

  const handleProfileImgSubmit = async (singleFielddata: any) => {
    try {
      const id = loginApiData && 'id' in loginApiData ? loginApiData.id : '';
      const response = await updateUserDtl({
        id,
        updates: { ProfileURL: singleFielddata.ProfileURL },
      });

      if (response.data.success) {
        const { data: uploadFileUrl } = await getMediaUrl({ fileName: singleFielddata.ProfileURL });
        setProfileUrl(singleFielddata.ProfileURL ? uploadFileUrl || '' : '');
        dispatch(setLoginApiData({ ...loginApiData, ProfileURL: singleFielddata.ProfileURL }));
        toast.success(t('PROFILE_PICTURE_UPDATED_SUCCESSFULLY'));
      }
    } catch (error) {
      console.error('Error in file upload process:', error);
      toast.error(t('PROFILE_PICTURE_UPDATION_FAILED'));
    }
  };

  const handleSignatureSubmit = async (signature: any) => {
    try {
      const id = loginApiData && 'id' in loginApiData ? loginApiData.id : '';
      const response = await updateUserDtl({
        id,
        updates: { messageSignature: signature },
      });

      if (response.data.success) {
        dispatch(
          setLoginApiData({
            ...loginApiData,
            messageSignature: response?.data?.data?.user?.messageSignature,
          })
        );
        toast.success(t('EMAIL_SIGNATURE_SAVED_SUCCESSFULLY'));
      }
    } catch (error) {
      console.error('Error in saving email signature:', error);
      toast.error(t('EMAIL_SIGNATURE_SAVING_FAILED'));
    }
  };

  const handleCancel = () => {
    if (userProfileDetails) {
      reset({
        firstName: userProfileDetails.firstName,
        lastName: userProfileDetails.lastName,
        email: userProfileDetails.email,
        extNumber: userProfileDetails.extNumber,
        userExtId: userProfileDetails.userExtId,
        userExtPassword: userProfileDetails.userExtPassword,
      });
    }
    setHasChanges(false);
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const isAnyLoading = isLoading || isUpdating;
  if (isAnyLoading) return <LoadingScreen />;

  return (
    <Box sx={{ width: '100%' }}>
      {/* Header Section */}
      <Card sx={{ p: 3, my: 3 }}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { md: 'center' },
            justifyContent: 'space-between',
            gap: 3,
          }}
        >
          <Box>
            <Typography variant="h3" gutterBottom sx={{ fontWeight: 700, color: 'text.primary' }}>
              {t('USER_PROFILE')}
            </Typography>
            <Typography variant="h6" sx={{ color: 'text.secondary', fontWeight: 400 }}>
              {t('MANAGE_YOUR_PERSONAL_INFORMATION_AND_PREFERENCES')}
            </Typography>
          </Box>
          <Box sx={{ textAlign: { xs: 'left', md: 'right' } }}>
            {userProfileDetails && (
              <Chip
                label={userProfileDetails.status}
                color={
                  userProfileDetails.status === 'active'.toLocaleUpperCase()
                    ? 'success'
                    : userProfileDetails.status === 'inactive'.toLocaleUpperCase()
                      ? 'error'
                      : 'warning'
                }
                size="medium"
                sx={{ mb: 2 }}
              />
            )}
            <Typography variant="body2" color="text.secondary">
              Last updated: {new Date().toLocaleDateString()}
            </Typography>
          </Box>
        </Box>
      </Card>

      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, gap: 4 }}>
        {/* Sidebar Profile Card */}
        <Box sx={{ width: { xs: '100%', lg: '30%' } }}>
          <Card sx={{ p: 0, overflow: 'hidden' }}>
            <Box sx={{ p: 3, position: 'relative' }}>
              <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
                <FormImgUploadField
                  isEditable
                  label="ProfileURL"
                  name="ProfileURL"
                  defaultValue={profileUrl}
                  handleOnSubmit={handleProfileImgSubmit}
                  inUserProfile
                  t={t}
                />
              </Box>

              <Box sx={{ textAlign: 'center', mb: 3 }}>
                <Typography variant="h5" gutterBottom sx={{ fontWeight: 600 }}>
                  {watch('firstName')} {watch('lastName')}
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {watch('email')}
                </Typography>

                {watch('extNumber') && (
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 2,
                      mt: 2,
                      backgroundColor: 'background.neutral',
                      borderColor: 'divider',
                      textAlign: 'left',
                    }}
                  >
                    <Stack spacing={1}>
                      <Typography
                        variant="subtitle2"
                        sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <Iconify icon="solar:phone-bold" width={16} />
                        {t('EXTENSION')}
                      </Typography>
                      <Typography variant="body2" sx={{ color: 'primary.main', fontWeight: 500 }}>
                        {watch('extNumber')}
                      </Typography>
                    </Stack>
                  </Paper>
                )}
              </Box>

              {/* Quick Stats */}
              <Stack spacing={2} sx={{ mt: 3 }}>
                <Box
                  sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Account Status
                  </Typography>
                  <Chip label="Active" color="success" size="small" />
                </Box>
                <Box
                  sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <Typography variant="body2" color="text.secondary">
                    Member Since
                  </Typography>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    {new Date().getFullYear()}
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Card>

          {/* Help Card */}
          <Card sx={{ p: 3, mt: 3 }}>
            <Stack spacing={2}>
              <Typography
                variant="h6"
                sx={{ display: 'flex', alignItems: 'center', gap: 1, fontWeight: 600 }}
              >
                <Iconify icon="solar:info-circle-bold" width={20} />
                {t('QUICK_HELP')}
              </Typography>
              <Alert severity="info" sx={{ width: '100%' }}>
                {t('PROFILE_PICTURE_HELP')}
              </Alert>
              <Typography variant="body2" color="text.secondary">
                Your profile information is used across the platform. Keep it updated for better
                communication.
              </Typography>
            </Stack>
          </Card>
        </Box>

        {/* Main Content Area */}
        <Box sx={{ width: { xs: '100%', lg: '70%' } }}>
          <Card sx={{ overflow: 'hidden' }}>
            {/* Tabs Header */}
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs
                value={activeTab}
                onChange={handleTabChange}
                sx={{
                  '& .MuiTab-root': {
                    fontWeight: 600,
                    textTransform: 'none',
                    fontSize: '1rem',
                    minHeight: 60,
                  },
                }}
              >
                <Tab
                  icon={<Iconify icon="solar:user-rounded-bold" width={20} />}
                  iconPosition="start"
                  label={t('PROFILE_INFORMATION')}
                />
                <Tab
                  icon={<Iconify icon="solar:pen-bold" width={20} />}
                  iconPosition="start"
                  label={t('EMAIL_SIGNATURE')}
                />
                <Tab
                  icon={<Iconify icon="solar:settings-bold" width={20} />}
                  iconPosition="start"
                  label={t('PBX_SETTINGS')}
                />
              </Tabs>
            </Box>

            {/* Tab Panels */}
            <Box sx={{ p: 3 }}>
              {/* Profile Information Tab */}
              <TabPanel value={activeTab} index={0}>
                <Stack spacing={4}>
                  <Box>
                    {/* <Typography
                      variant="h5"
                      gutterBottom
                      sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}
                    >
                      <Iconify icon="solar:user-rounded-bold" width={24} />
                      {t('PERSONAL_DETAILS')}
                    </Typography> */}
                    <Typography variant="body2" color="text.secondary">
                      {t('UPDATE_YOUR_PERSONAL_INFORMATION')}
                    </Typography>
                  </Box>

                  {hasChanges && (
                    <Alert severity="warning" icon={<Iconify icon="solar:info-circle-bold" />}>
                      {t('YOU_HAVE_UNSAVED_CHANGES')}
                    </Alert>
                  )}

                  <Form methods={methods} onSubmit={onSubmit}>
                    <Stack spacing={4}>
                      <Box
                        sx={{
                          rowGap: 3,
                          columnGap: 2,
                          display: 'grid',
                          gridTemplateColumns: {
                            xs: 'repeat(1, 1fr)',
                            sm: 'repeat(2, 1fr)',
                          },
                        }}
                      >
                        <Field.Text
                          name="firstName"
                          label={t('FIRST_NAME')}
                          slotProps={{
                            input: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Iconify icon="solar:user-rounded-bold" width={20} />
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                        <Field.Text
                          name="lastName"
                          label={t('LAST_NAME')}
                          slotProps={{
                            input: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Iconify icon="solar:user-rounded-bold" width={20} />
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                        <Field.Text
                          name="email"
                          label={t('EMAIL_ADDRESS')}
                          disabled
                          slotProps={{
                            input: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Iconify icon="solar:letter-bold" width={20} />
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                      </Box>

                      <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end', pt: 2 }}>
                        <Button
                          onClick={handleCancel}
                          disabled={!hasChanges}
                          variant="outlined"
                          startIcon={<Iconify icon="solar:close-circle-bold" />}
                          sx={{ minWidth: 120 }}
                        >
                          {t('CANCEL')}
                        </Button>
                        <Button
                          type="submit"
                          variant="contained"
                          disabled={!hasChanges || isUpdating}
                          startIcon={<Iconify icon="solar:check-circle-bold" />}
                          sx={{ minWidth: 140 }}
                        >
                          {isUpdating ? t('SAVING') : t('SAVE_CHANGES')}
                        </Button>
                      </Stack>
                    </Stack>
                  </Form>
                </Stack>
              </TabPanel>

              {/* Email Signature Tab */}
              <TabPanel value={activeTab} index={1}>
                <EmailSignatureForm
                  initialValue={
                    loginApiData &&
                    'messageSignature' in loginApiData &&
                    typeof loginApiData.messageSignature === 'string'
                      ? loginApiData.messageSignature
                      : ''
                  }
                  onSave={handleSignatureSubmit}
                />
              </TabPanel>

              {/* PBX Settings Tab */}
              <TabPanel value={activeTab} index={2}>
                <Stack spacing={4}>
                  <Box>
                    {/* <Typography
                      variant="h5"
                      gutterBottom
                      sx={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 1 }}
                    >
                      <Iconify icon="solar:settings-bold" width={24} />
                      {t('PBX_SETTINGS')}
                    </Typography> */}
                    <Typography variant="body2" color="text.secondary">
                      {t('CONFIGURE_YOUR_TELEPHONY_SETTINGS')}
                    </Typography>
                  </Box>

                  <Form methods={methods} onSubmit={onSubmit}>
                    <Stack spacing={3}>
                      <Box
                        sx={{
                          rowGap: 3,
                          columnGap: 2,
                          display: 'grid',
                          gridTemplateColumns: {
                            xs: 'repeat(1, 1fr)',
                            sm: 'repeat(2, 1fr)',
                          },
                        }}
                      >
                        <Field.Text
                          name="extNumber"
                          label={t('EXT_NUMBER')}
                          slotProps={{
                            input: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Iconify icon="solar:phone-bold" width={20} />
                                </InputAdornment>
                              ),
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
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Iconify icon="solar:user-id-bold" width={20} />
                                </InputAdornment>
                              ),
                            },
                          }}
                        />
                        <Field.Text
                          name="userExtPassword"
                          label={t('USER_EXT_PWD')}
                          type={showPassword.value ? 'text' : 'password'}
                          slotProps={{
                            inputLabel: { shrink: true },
                            input: {
                              startAdornment: (
                                <InputAdornment position="start">
                                  <Iconify icon="solar:lock-password-bold" width={20} />
                                </InputAdornment>
                              ),
                              endAdornment: (
                                <InputAdornment position="end">
                                  <Tooltip
                                    title={
                                      showPassword.value
                                        ? `${t('HIDE_PASSWORD')}`
                                        : `${t('SHOW_PASSWORD')}`
                                    }
                                  >
                                    <IconButton
                                      onClick={showPassword.onToggle}
                                      edge="end"
                                      size="small"
                                    >
                                      <Iconify
                                        icon={
                                          showPassword.value
                                            ? 'solar:eye-bold'
                                            : 'solar:eye-closed-bold'
                                        }
                                        width={20}
                                      />
                                    </IconButton>
                                  </Tooltip>
                                </InputAdornment>
                              ),
                            },
                            htmlInput: { autoComplete: 'new-password' },
                          }}
                        />
                      </Box>

                      <Stack direction="row" spacing={2} sx={{ justifyContent: 'flex-end', pt: 2 }}>
                        <Button
                          onClick={handleCancel}
                          disabled={!hasChanges}
                          variant="outlined"
                          startIcon={<Iconify icon="solar:close-circle-bold" />}
                          sx={{ minWidth: 120 }}
                        >
                          {t('CANCEL')}
                        </Button>
                        <Button
                          type="submit"
                          variant="contained"
                          disabled={!hasChanges || isUpdating}
                          startIcon={<Iconify icon="solar:check-circle-bold" />}
                          sx={{ minWidth: 140 }}
                        >
                          {isUpdating ? t('SAVING') : t('SAVE_CHANGES')}
                        </Button>
                      </Stack>
                    </Stack>
                  </Form>
                </Stack>
              </TabPanel>
            </Box>
          </Card>
        </Box>
      </Box>
    </Box>
  );
}
