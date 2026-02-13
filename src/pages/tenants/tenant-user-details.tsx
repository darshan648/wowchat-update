import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import { Box, Stack, Typography, CircularProgress } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';

import { setTenantIdLS } from 'src/utils/localStorageUtils';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

import { DetailsPageCommon } from 'src/components/details/details';

import { useGetTenantDtlMutation } from './slice/tenantsApi';
import { useGetUserDtlMutation } from '../setting/components/users/slice/userApi';
import { UserDetailsForm } from '../setting/components/users/components/user-details-form';

import type { ITenant } from './tenants.types';

// ----------------------------------------------------------------------

const metadata = { title: `User Details |  User | Setting - ${CONFIG.appName}` };

export default function TenantUserDetailsPage() {
  const { t } = useTranslate('navbar');
  const { tenantId = '', userId = '' } = useParams();
  const [getUserDtl, { isLoading }] = useGetUserDtlMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();
  const [getTenantDtl] = useGetTenantDtlMutation();
  const [currentTenant, setCurrentTenant] = useState<ITenant | null>(null);
  const [loadingTenant, setLoadingTenant] = useState(true);

  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    if (userId) {
      getUserDtl(userId)
        .unwrap()
        .then(async (res) => {
          const companyDtl = res ?? null;
          if (companyDtl.ProfileURL) {
            const { data: uploadFileUrl } = await getMediaUrl({
              fileName: companyDtl?.ProfileURL ?? '',
            });
            setCurrentUser(companyDtl ? { ...companyDtl, ProfileURL: uploadFileUrl } : null);
            return;
          }
          setCurrentUser(companyDtl ? { ...companyDtl } : null);
        })
        .catch((err) => {
          toast.error('User Detail Not Found.');
        });
    }

    return () => {
      // removeTenantIdLS();
      setCurrentUser(null); // Reset currentUser on unmount
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  useEffect(() => {
    if (tenantId) {
      getTenantDtl(tenantId)
        .unwrap()
        .then(async (res) => {
          const tenantDtl = res?.data?.tenant ?? null;
          setTenantIdLS(tenantDtl.id ?? '');
          if (tenantDtl.ProfileURL) {
            const { data: uploadFileUrl } = await getMediaUrl({
              fileName: tenantDtl?.ProfileURL ?? '',
            });
            setCurrentTenant(tenantDtl ? { ...tenantDtl, ProfileURL: uploadFileUrl } : null);
            return;
          }

          setCurrentTenant(tenantDtl ? { ...tenantDtl, ProfileURL: null } : null);
        })
        .catch((err) => {
          toast.error('Tenant Detail Not Found.');
        })
        .finally(() => {
          setLoadingTenant(false); // ✅ important
          // removeTenantIdLS();
        });
    }

    return () => {
      // removeTenantIdLS(); // Cleanup function to reset tenant ID in local storage
      setCurrentTenant(null);
      setLoadingTenant(true); // Reset when unmounting
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tenantId]);

  if ((isLoading && !currentUser) || (loadingTenant && !currentTenant)) {
    return (
      <Box
        sx={{
          height: '90vh',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Stack spacing={2} alignItems="center">
          <CircularProgress size={48} />
          <Typography variant="h6">{t('LOADING')}</Typography>
        </Stack>
      </Box>
    );
  }

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={currentUser?.firstName || currentUser?.lastName || currentUser?.email || 'Unknown'}
        backHref={paths.tenant.details(tenantId || '')}
        breadcrumbsLink={[
          { name: `${t('TENANTS')}`, href: paths.tenant.root },
          { name: currentTenant?.name || 'Unknown', href: paths.tenant.details(tenantId || '') },
          {
            name:
              currentUser?.firstName || currentUser?.lastName || currentUser?.email || 'Unknown',
          },
        ]}
        components={
          <UserDetailsForm currentUser={currentUser} isLoading={isLoading || loadingTenant} />
        }
      />
    </>
  );
}
