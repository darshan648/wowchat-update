import type { UseBooleanReturn } from 'minimal-shared/hooks';

import React from 'react';
import { toast } from 'sonner';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';

import { Box } from '@mui/material';

import { useTranslate } from 'src/locales';
import { AuthLoader } from 'src/pages/auth/shared';
import { useRegisterUserMutation } from 'src/pages/auth/slice/authApi';
import { SignUpForm } from 'src/pages/auth/components/sign-up/SignUpForm';

import { RightDrawer } from 'src/components/right-drawer/RightDrawer';

import { useUpdateTenantMutation } from '../slice/tenantsApi';
import { type ITenant, defaultFilter, type IDefaultFilter } from '../tenants.types';

type tenantFormProps = {
  tenantFormDialog: UseBooleanReturn;
  open: boolean;
  onClose: () => void;
  selectedTenant?: ITenant;
  _tenantList: ITenant[] | [];
  setLoader: React.Dispatch<React.SetStateAction<boolean>>;
  getTenantsListFunc: (params: IDefaultFilter) => Promise<void>;
  pageLimit: number;
  queryParams: any;
  isTeantListView?: boolean; // This prop is not used in the current implementation but can be used for future enhancements
};

export function TenantForm({
  tenantFormDialog,
  open,
  onClose,
  selectedTenant,
  _tenantList,
  setLoader,
  getTenantsListFunc,
  pageLimit,
  queryParams = defaultFilter,
  isTeantListView = false, // This prop is not used in the current implementation but can be used for future enhancements
}: tenantFormProps) {
  const { t } = useTranslate('translation');
  const [registerUser, { isLoading }] = useRegisterUserMutation();
  const [updateTenant] = useUpdateTenantMutation();

  const { executeRecaptcha } = useGoogleReCaptcha();

  const onCloseHandler = () => onClose();

  const getUpdatedFields = (original: Partial<ITenant> | undefined, updated: Partial<ITenant>) => {
    if (!original) return updated; // If no original, send everything (new entry)

    return Object.keys(updated).reduce((acc, key) => {
      if (updated[key as keyof ITenant] !== original[key as keyof ITenant]) {
        const value = updated[key as keyof ITenant];
        if (value !== null) {
          acc[key as keyof ITenant] = value as any;
        }
      }
      return acc;
    }, {} as Partial<ITenant>);
  };

  const handleSubmitData = async (data: any) => {
    function convertNullToString(obj: any) {
      return Object.fromEntries(
        Object.entries(obj).map(([key, value]) => [key, value === '' ? null : value])
      );
    }
    try {
      if (data.id) {
        const originalTenant = _tenantList.find((tenantItem) => tenantItem.id === data.id);
        const updatedTenant = getUpdatedFields(originalTenant, data);

        /////////////////////////////
        delete updatedTenant.createdAt;
        delete updatedTenant.updatedAt;
        /////////////////////////////

        if (Object.keys(updatedTenant).length > 0) {
          setLoader(true);
          await updateTenant({ id: data.id, updates: convertNullToString(updatedTenant) })
            .unwrap()
            .then((res) => {
              // tenantFormDialog.onFalse();
              toast.success(t('TENANT_UPDATED_SUCCESSFULLY'));
            })
            .catch((err) => {
              toast.error(t('TENANT_UPDATION_FAILED'));
            });
        }
      } else {
        if (!executeRecaptcha) return;

        const token = await executeRecaptcha('login');
        if (!token) {
          console.warn('Captcha verification failed. Please try again.');
        }

        await registerUser({ ...data, captchaToken: token })
          .unwrap()
          .then((res) => {
            toast.success(t('TENANT_CREATED_SUCCESSFULLY'));
          })
          .catch((err) => {
            if (!err?.data?.success && err?.data?.message === 'Username already exists') {
              toast.error(t('TENANT_ALREADY_EXISTS'));
            } else {
              toast.error(t('TENANT_CREATION_FAILED'));
            }
          });
      }
      tenantFormDialog.onFalse();
      getTenantsListFunc({ ...queryParams, limit: pageLimit });
    } catch (err) {
      console.error('Error During Tenant Operation (Create/Edit):', err);
    }
  };

  return (
    <RightDrawer
      open={open}
      onClose={() => {
        if (!isLoading) onCloseHandler();
      }}
      title={`${selectedTenant && selectedTenant?.name !== '' ? t('EDIT') : t('CREATE')} ${t('TENANT')}`}
      ariaLabelledby="tenant-form-title"
    >
      {isLoading && <AuthLoader isRadius={false} />}
      <Box>
        <SignUpForm
          onSubmitHandler={handleSubmitData}
          signUpBtnText={t('CREATE_TENANT')}
          isLoading={isLoading}
          isDialogOpen={open}
          isSaveCancelBtnVisible
          cancelBtnHandler={onCloseHandler}
          isTeantListView={isTeantListView}
        />
      </Box>
    </RightDrawer>
  );
}
