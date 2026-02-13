import { toast } from 'sonner';
import React, { useState, useEffect } from 'react';

import { Box, Grid, useTheme, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';
import { View500 } from 'src/pages/error/view';
import { AuthLoader } from 'src/pages/auth/shared';
import { RenderSingleFieldEdit } from 'src/pages/tickets/components/render-single-field-edit';

import { useUpdateLimitMutation } from '../slice/tenantsApi';

import type { ITenant } from '../tenants.types';

type SettingPageProps = {
  currentTenant: ITenant | null;
  handleOnSubmit: (singleFielddata: any) => Promise<boolean>;
  tenantUpdateLoader: boolean;
};

export const SettingPage = ({
  currentTenant,
  handleOnSubmit,
  tenantUpdateLoader,
}: SettingPageProps) => {
  const { t } = useTranslate('translation');
  const [updateLimit] = useUpdateLimitMutation();
  const [fields, setFields] = useState<any[]>([]);
  const theme = useTheme();

  useEffect(() => {
    if (currentTenant?.tenantLimits) {
      const limits = currentTenant.tenantLimits ?? {};
      const flds = Object.keys(limits)
        .map((fld) => {
          if (
            [
              'maxUsers',
              'ticketManage',
              'campaign',
              'userGroups',
              'tollFreeNumber',
              'unifiedNumber',
              'localNumber',
              'maxWhatsappMessageSend',
              'storageGB',
            ].includes(limits[fld]?.limitDefinition?.name)
          ) {
            return {
              ...limits[fld]?.limitDefinition,
              used: limits[fld]?.used,
              value: limits[fld]?.value,
              mainId: limits[fld]?.id,
            };
          }
          return null;
        })
        .filter(Boolean);

      setFields(flds);
    }
  }, [currentTenant]);

  const singlefldList = {
    maxUsers: [{ name: 'maxUsers', required: true }],
  };

  const handleOnSumbit = async (singleFielddata: any, id: any) => {
    try {
      const res = await updateLimit({
        id,
        value: singleFielddata?.maxUsers,
      });
      if ('data' in res && res.data?.success) {
        setFields((prev: any) =>
          prev.map((item: any) => {
            if (item?.mainId === id) {
              return {
                ...item,
                value: singleFielddata?.maxUsers,
              };
            }
            return item;
          })
        );
        toast.success(t('TENANT_UPDATED_SUCCESSFULLY'));
        return true;
      }
      return false;
    } catch (error) {
      // handle error if needed
      return false;
    }
  };

  const error = false;
  if (error) return <View500 />;

  return (
    <Box sx={{ padding: '3%', width: '100%' }}>
      {tenantUpdateLoader && <AuthLoader />}

      {/* <Typography variant="h4" gutterBottom>
        {t('Tenant Limits')}
      </Typography>

      <Typography variant="body2" color="text.secondary" mb={3}>
        Configure and manage tenant-specific limits.
      </Typography> */}

      {fields.length > 0 ? (
        <Grid container spacing={2}>
          {fields.map((item) => (
            <Grid item xs={12} sm={6} md={4} key={item.id}>
              <Box
                sx={{
                  p: 2,
                  border: `1px solid ${theme.palette.divider}`,
                  borderRadius: 2,
                  backgroundColor: theme.palette.background.paper,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                  height: '100%',
                }}
              >
                <Typography variant="subtitle2" color="text.secondary">
                  {item.label}
                </Typography>

                {item.name === 'maxUsers' ? (
                  <RenderSingleFieldEdit
                    name="maxUsers"
                    type="select"
                    label={t('maxUsers')}
                    value={String(item.value ?? '')}
                    options={Array.from({ length: 100 }, (_, i) => ({
                      value: String(i + 1),
                      label: String(i + 1),
                    }))}
                    resolverFldSchema={singlefldList['maxUsers']}
                    handleOnSubmit={(data: any) => handleOnSumbit(data, item.mainId)}
                    icon=""
                    isEdit
                  />
                ) : (
                  <Typography variant="h6">{String(item.value)}</Typography>
                )}
                {/* <Typography variant="h6">{String(item.value)}</Typography> */}
              </Box>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            mt: 10,
          }}
        >
          <Typography variant="subtitle1">{t('NO_TENANT_SETTINGS')}</Typography>
        </Box>
      )}
    </Box>
  );
};
