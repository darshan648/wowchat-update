import type { RootState } from 'src/redux/store';

import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Stack from '@mui/material/Stack';
import { Button, MenuItem, Typography } from '@mui/material';

import validationSchema from 'src/utils/validationSchema';
import { _companySize, _businessIndustry } from 'src/utils/constants';

import { useTranslate } from 'src/locales';
import { useAppDispatch, useAppSelector } from 'src/hook/hooks';
import { setLoginApiData } from 'src/pages/auth/slice/authSlice';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import {
  useGetTenantDtlMutation,
  useUpdateTenantMutation,
} from 'src/pages/tenants/slice/tenantsApi';

import { Form, Field } from 'src/components/hook-form';
import { FormImgUploadField } from 'src/components/singlefieldedit/form-image-upload-field';

export const languageDropdown = [
  { value: 'en', label: 'English' },
  { value: 'ar', label: 'Arabic' },
];

export function OrganizationForm() {
  const [currentTab, setCurrentTab] = useState('profile');
  const [currentTenant, setCurrentTenant] = useState<any>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [billingContact, setBillingContact] = useState<any>(null);

  const loginApiData = useAppSelector((state: RootState) => state.auth.loginApiData);

  const { t } = useTranslate('translation');

  const [getTenantDtl] = useGetTenantDtlMutation();
  const [updateTenant] = useUpdateTenantMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  const dispatch = useAppDispatch();

  type organizationSchemaType = {
    firstName: string;
    lastName: string;
    organizationName: string;
    supportEmail: string;
    CRNumber: string;
    businessIndustry: string | null;
    companySize: string | null;
  };

  const fldList = [
    { name: 'organizationName', required: false },
    { name: 'supportEmail', required: false },
    { name: 'CRNumber', required: true },
    { name: 'businessIndustry', required: true },
    { name: 'companySize', required: true },
  ];

  const organizationSchema = validationSchema(fldList, t);

  const defaultValues: organizationSchemaType = {
    firstName: '',
    lastName: '',
    organizationName: currentTenant?.name ?? '',
    supportEmail: currentTenant?.supportEmail ?? '',
    CRNumber: currentTenant?.regNumber ?? '',
    businessIndustry: currentTenant?.businessIndustry ?? '',
    companySize: currentTenant?.companySize ?? '',
  };

  const methods = useForm<organizationSchemaType>({
    mode: 'onSubmit',
    resolver: zodResolver(organizationSchema),
    defaultValues,
    values: defaultValues,
  });

  const { handleSubmit, reset } = methods;

  const handleChangeTab = useCallback((event: React.SyntheticEvent, newValue: string) => {
    setCurrentTab(newValue);
  }, []);

  const onSubmit = handleSubmit(async (data) => {
    setIsSubmitting(true);
    const updatedData = {
      supportEmail: data.supportEmail,
      name: data.organizationName,
      regNumber: data.CRNumber,
      businessIndustry: data.businessIndustry,
      companySize: data.companySize,
    };

    try {
      const response = await updateTenant({
        updates: updatedData,
        id: loginApiData && 'tenantId' in loginApiData ? loginApiData.tenantId : '',
      });

      if (response) {
        toast.success(t('ORG_PROFILE_UPDATED_SUCCESSFULLY'));
        // Update local state with new data
        setCurrentTenant((prev: any) => ({
          ...prev,
          ...updatedData,
        }));
      }
    } catch (error) {
      console.error('Error updating organization profile:', error);
      toast.error(t('ORG_PROFILE_UPDATION_FAILED'));
    } finally {
      setIsSubmitting(false);
    }
  });

  useEffect(() => {
    const safeParseJSON = (value: string | null | undefined) => {
      try {
        if (!value) return undefined; // skip null, undefined, empty
        return JSON.parse(value);
      } catch {
        return undefined; // skip invalid JSON
      }
    };

    const getCurrentTenantDtl = async (tenantId: string) => {
      try {
        const res = await getTenantDtl(tenantId).unwrap();
        const tenantDtl = res?.data?.tenant ?? null;

        if (tenantDtl) {
          let profileUrl: string | null = null;

          if (tenantDtl.ProfileURL) {
            const { data: uploadFileUrl } = await getMediaUrl({
              fileName: tenantDtl.ProfileURL,
            });
            profileUrl = uploadFileUrl || null;
          }

          setCurrentTenant({ ...tenantDtl, ProfileURL: profileUrl });

          // Parse billing data
          const parsedBillingData = safeParseJSON(tenantDtl.billingData);
          setBillingContact(parsedBillingData);

          // Reset form with new values
          reset({
            firstName: '',
            lastName: '',
            organizationName: tenantDtl.name ?? '',
            supportEmail: tenantDtl.supportEmail ?? '',
            CRNumber: tenantDtl.regNumber ?? '',
            businessIndustry: tenantDtl.businessIndustry ?? '',
            companySize: tenantDtl.companySize ?? '',
          });
        } else {
          setCurrentTenant(null);
          setBillingContact(null);
        }
      } catch (err) {
        toast.error(t('TENANT_DETAIL_NOT_FOUND'));
      }
    };

    if (loginApiData && 'tenantId' in loginApiData && loginApiData.tenantId) {
      getCurrentTenantDtl(loginApiData.tenantId);
    }
  }, [loginApiData, reset, getTenantDtl, getMediaUrl, t]);

  const handleProfileImgSubmit = async (singleFielddata: any) => {
    try {
      const response = await updateTenant({
        updates: { ProfileURL: singleFielddata.ProfileURL },
        id: loginApiData && 'tenantId' in loginApiData ? loginApiData.tenantId : '',
      });

      if (response && response?.data) {
        const { data: uploadFileUrl } = await getMediaUrl({ fileName: singleFielddata.ProfileURL });
        setCurrentTenant((prev: any) => ({
          ...prev,
          ProfileURL: uploadFileUrl,
        }));
        if (loginApiData && 'tenant' in loginApiData) {
          dispatch(
            setLoginApiData({
              ...loginApiData,
              tenant: {
                ...(loginApiData.tenant || {}),
                ProfileURL: singleFielddata.ProfileURL,
              },
            })
          );
        }
        toast.success(t('ORG_PROFILE_UPDATED_SUCCESSFULLY'));
      }
    } catch (error) {
      console.error('Error in file upload process:', error);
      toast.error(t('ORG_PROFILE_UPDATION_FAILED'));
    }
  };

  return (
    <Box sx={{ py: 4, width: '100%' }}>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" fontWeight="bold" gutterBottom>
          {t('ORGANIZATION_PROFILE')}
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t('MANAGE_YOUR_ORGANIZATION_INFORMATION')}
        </Typography>
      </Box>

      <Box
        sx={{
          display: 'grid',
          gap: 4,
          gridTemplateColumns: { xs: '1fr', md: '300px 1fr' },
          alignItems: 'start',
        }}
      >
        {/* Profile Image Section */}
        <Card
          sx={{
            p: 4,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            borderRadius: 2,
            boxShadow: 1,
          }}
        >
          <Typography variant="h6" fontWeight="600" gutterBottom>
            {t('ORGANIZATION_LOGO')}
          </Typography>

          <Box sx={{ my: 3 }}>
            <FormImgUploadField
              isEditable
              label="ProfileURL"
              name="ProfileURL"
              defaultValue={currentTenant?.ProfileURL}
              handleOnSubmit={handleProfileImgSubmit}
              inUserProfile
              t={t}
            />
          </Box>

          <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ mt: 1 }}>
            {t('UPLOAD_ORG_LOGO_DESCRIPTION')}
          </Typography>
        </Card>

        <Stack spacing={4}>
          {/* Organization Details Form */}
          <Card
            sx={{
              p: 4,
              borderRadius: 2,
              boxShadow: 1,
            }}
          >
            <Typography variant="h6" fontWeight="600" gutterBottom sx={{ mb: 3 }}>
              {t('ORGANIZATION_DETAILS')}
            </Typography>

            <Form methods={methods} onSubmit={onSubmit}>
              <Box
                sx={{
                  rowGap: 3,
                  columnGap: 2,
                  display: 'grid',
                  gridTemplateColumns: { xs: 'repeat(1, 1fr)', sm: 'repeat(2, 1fr)' },
                }}
              >
                <Field.Text
                  disabled
                  name="organizationName"
                  label={t('ORG_NAME')}
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                />

                <Field.Text
                  name="supportEmail"
                  label={t('SUPPORT_EMAIL')}
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                />

                <Field.Text
                  name="CRNumber"
                  label={t('CR_NUMBER')}
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                />

                <Field.Select
                  name="businessIndustry"
                  label={t('BUSINESS_INDUSTRY')}
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                >
                  {_businessIndustry.map((option: any) => (
                    <MenuItem key={option.value} value={option.value}>
                      {t(option.label)}
                    </MenuItem>
                  ))}
                </Field.Select>

                <Field.Select
                  name="companySize"
                  label={t('COMPANY_SIZE')}
                  slotProps={{
                    inputLabel: { shrink: true },
                  }}
                >
                  {_companySize.map((option: any) => (
                    <MenuItem key={option.value} value={option.value}>
                      {t(option.label)}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Box>

              <Stack
                sx={{
                  mt: 4,
                  alignItems: { xs: 'stretch', sm: 'flex-end' },
                  gap: 2,
                }}
              >
                <Button
                  type="submit"
                  variant="contained"
                  size="large"
                  disabled={isSubmitting}
                  sx={{
                    minWidth: 150,
                    px: 4,
                  }}
                >
                  {isSubmitting ? t('SAVING') : t('SAVE_CHANGES')}
                </Button>
              </Stack>
            </Form>
          </Card>

          {/* Billing Contact Information */}
          {billingContact && (
            <Card sx={{ p: 4, borderRadius: 2, boxShadow: 1 }}>
              <Typography variant="h6" fontWeight="600" gutterBottom sx={{ mb: 3 }}>
                {t('BILLING_CONTACT_INFORMATION')}
              </Typography>

              <Box
                sx={{
                  display: 'grid',
                  gap: 3,
                  gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                }}
              >
                {currentTenant?.billingId && (
                  <Box
                    sx={{
                      gridColumn: '1 / -1',
                      mb: 1,
                    }}
                  >
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      {t('BILLING_ID')}
                    </Typography>
                    <Typography variant="body1" fontWeight="500">
                      {currentTenant.billingId}
                    </Typography>
                  </Box>
                )}

                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {t('FIRST_NAME')}
                  </Typography>
                  <Typography variant="body1" fontWeight="500">
                    {billingContact.firstName || 'N/A'}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {t('LAST_NAME')}
                  </Typography>
                  <Typography variant="body1" fontWeight="500">
                    {billingContact.lastName || 'N/A'}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {t('EMAIL')}
                  </Typography>
                  <Typography variant="body1" fontWeight="500">
                    {billingContact.email || 'N/A'}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {t('PHONE_NUMBER')}
                  </Typography>
                  <Typography variant="body1" fontWeight="500">
                    {billingContact.phoneNumber || 'N/A'}
                  </Typography>
                </Box>
              </Box>
            </Card>
          )}

          {/* Organization Information Section */}
          {currentTenant && (
            <Card sx={{ p: 4, borderRadius: 2, boxShadow: 1 }}>
              <Typography variant="h6" fontWeight="600" gutterBottom sx={{ mb: 3 }}>
                {t('ORGANIZATION_INFORMATION')}
              </Typography>

              <Box
                sx={{
                  display: 'grid',
                  gap: 3,
                  gridTemplateColumns: {
                    xs: '1fr',
                    sm: 'repeat(2, 1fr)',
                    md: 'repeat(3, 1fr)',
                  },
                }}
              >
                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {t('ORGANIZATION_ID')}
                  </Typography>
                  <Typography variant="body1" fontWeight="500">
                    {currentTenant.id || 'N/A'}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {t('CREATED_AT')}
                  </Typography>
                  <Typography variant="body1" fontWeight="500">
                    {currentTenant.createdAt
                      ? new Date(currentTenant.createdAt).toLocaleDateString()
                      : 'N/A'}
                  </Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {t('UPDATED_AT')}
                  </Typography>
                  <Typography variant="body1" fontWeight="500">
                    {currentTenant.updatedAt
                      ? new Date(currentTenant.updatedAt).toLocaleDateString()
                      : 'N/A'}
                  </Typography>
                </Box>
              </Box>
            </Card>
          )}
        </Stack>
      </Box>

      {/* Empty state for billing if no contact info but tab selected? 
           Logic above hides it. Might want to show empty state/message instead. 
           For now, sticking to user request to show the data. 
       */}
      {currentTab === 'billing' && !billingContact && (
        <Box sx={{ mt: 4, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            {t('NO_BILLING_INFORMATION_AVAILABLE')}
          </Typography>
        </Box>
      )}
    </Box>
  );
}
