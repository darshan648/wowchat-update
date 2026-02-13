import type { TableHeadCellProps } from 'src/components/table';

import React, { useEffect } from 'react';

import {
  Box,
  Card,
  Grid,
  Table,
  TableRow,
  TableHead,
  TableCell,
  TableBody,
  Typography,
  TableContainer,
} from '@mui/material';

import { paths } from 'src/routes/paths';

import { modifiedTypes } from 'src/utils/constants';

import { useTranslate } from 'src/locales';
import { useGetMediaUrlMutation, useGetMessageListMutation } from 'src/pages/chat/slice/chatApi';

import { TableCustom, useTableConfig } from 'src/components/table';
import WhatsAppTemplates from 'src/components/tamplates/media-with-link';
import LineTemplatePreview from 'src/components/tamplates/lineTemplatePreview';

import { IPhoneFrame } from './IPhoneFrame';

// PLACEHOLDERS — Replace with your real imports

type CampaignFields = {
  body: string[];
  header: string[];
  buttons: string[];
};

function CampaignDetail({ currentCampaign, customTabs, isLoading }: any) {
  const { t } = useTranslate('translation');

  function flattenCampaignFieldsVal(newdata: CampaignFields): Record<number, string> {
    const merged = [...(newdata.body ?? []), ...(newdata.header ?? []), ...(newdata.buttons ?? [])];

    const result: Record<number, string> = {};

    merged.forEach((value, index) => {
      result[index] = value;
    });

    return result;
  }

  const contactFields = ['firstName', 'lastName', 'phone', 'email'];

  const tableConfig = useTableConfig({
    moduleName: 'campaign',
    fields: contactFields,
    fieldMap: {
      firstName: 'conversation.contact.firstName',
      lastName: 'conversation.contact.lastName',
      phone: 'conversation.contact.phone',
      email: 'conversation.contact.email',
    },
    customTransform: (filters: any[], newParams: any) => {
      const updatedFilters = [...filters];

      updatedFilters.push({
        fieldname: 'campaignId',
        search: currentCampaign?.id ?? '',
      });

      console.log("🚀 ~ CampaignDetail ~ newParams.TabFilter:", newParams.TabFilter)
      if (newParams.TabFilter && !['ALL', 'all'].includes(newParams.TabFilter)) {
        updatedFilters.push({
          fieldname: 'status',
          search: newParams.TabFilter,
        });
      }

      return updatedFilters;
    },
  });

  const [audienceList, setAudienceList] = React.useState<any[]>([]);

  const [getAudienceList] = useGetMessageListMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  const TABLE_HEAD: TableHeadCellProps[] = [
    { id: 'firstName', label: t('FIRST_NAME'), width: 200, isDisable: true },
    { id: 'lastName', label: t('LAST_NAME'), width: 200 },
    {
      id: 'phone',
      label: t('CONTACT_NUM'),
      width: 200,
      filterable: true,
      type: modifiedTypes.text,
    },
    { id: 'email', label: t('EMAIL'), width: 200 },
    { id: 'status', label: t('STATUS'), width: 200 },
  ];

  const getProfileUrl = async (filePath: string | null) => {
    if (filePath) {
      const { data: uploadFileUrl } = await getMediaUrl({ fileName: filePath });
      return uploadFileUrl;
    }
    return '';
  };

  useEffect(() => {
    if (!currentCampaign) return;

    // We use tableConfig.queryParams directly.
    // But we need to ensure local additions (like channelType) are there?
    // In previous code `channelType: 'WHATSAPP'` was in defaultFilter.
    // In handleQueryChange it sets `channelType: 'WHATSAPP'`.
    // useTableConfig doesn't support extra root properties easily except via customTransform returning new object?
    // Wait, useTableConfig customTransform returns FILTERS array.
    // It doesn't allow changing root properties like channelType?
    // Let's check useTableConfig.
    // It returns `transformedData` which has `filters`, `page`, etc.
    // It doesn't seem to support arbitrary root props in `queryParams` state unless we hack it.
    // But `getAudienceList` expects `channelType`.
    // We can merge it in the API call.

    // Also we need to make sure campaignId is there.
    // currentCampaign.id is available here.
    // We can inject it into the API call params here directly, instead of relying on queryParams state to hold it?
    // Previous code put it in filters.
    // My customTransform puts it in filters.
    // So `tableConfig.queryParams` will have it IF handleQueryChange was called.
    // But on first render, it might not be there if default state didn't include it.
    // The previous code `useEffect` manually added it on mount/update.
    // With useTableConfig, default filters don't include it.
    // So we should merge it here.

    const fetchAudienceList = async () => {
      try {
        tableConfig.setLoader(true);
        const apiParams = {
          ...tableConfig.queryParams,
          channelType: currentCampaign?.channel?.channelType ?? 'WHATSAPP',
          filters: [
            ...tableConfig.queryParams.filters,
            ...(tableConfig.queryParams.filters.some((f: any) => f.fieldname === 'campaignId')
              ? []
              : [{ fieldname: 'campaignId', search: currentCampaign?.id ?? '' }]),
          ],
        };

        if (!currentCampaign?.id) {
          tableConfig.setLoader(false);
          return;
        }

        const res = await getAudienceList(apiParams).unwrap();
        tableConfig.setTotalCount(res.total || 0);

        const updatedList = await Promise.all(
          (res.list || []).map(async (item: any) => ({
            conversationId: item.id,
            status: item.status,
            ...item.contact,
            ProfileURL: await getProfileUrl(item.contact?.ProfileURL),
            errorReason: item.errorReason,
          }))
        );

        setAudienceList(updatedList);
        tableConfig.setLoader(false);
      } catch (err) {
        console.error(err);
        tableConfig.setLoader(false);
      }
    };

    fetchAudienceList();
  }, [tableConfig.queryParams, currentCampaign]);

  // Audience Filters
  const audienceFilter = currentCampaign?.audienceFilter;
  const hasGlobalSearch = !!audienceFilter?.globalSearch?.trim();
  const validFilters = audienceFilter?.filters?.filter((f: any) => f.filterType?.trim()) || [];
  const hasValidFilters = validFilters.length > 0;

  const channelType = currentCampaign?.channel?.channelType
    ? currentCampaign?.channel?.channelType
    : 'whatsapp'; // default fallback

  return (
    <Grid container spacing={3} sx={{ p: 2 }}>
      {/* LEFT SIDE */}
      <Grid item xs={12} md={4}>
        <Box sx={{ position: 'sticky', top: 16 }}>
          <Card sx={{ my: 3, p: 1.5, borderRadius: 2 }}>
            <Typography variant="h5">{currentCampaign?.title}</Typography>
          </Card>

          {(hasGlobalSearch || hasValidFilters) && (
            <Card sx={{ my: 3, p: 1.5, borderRadius: 2 }}>
              {hasGlobalSearch && (
                <Typography variant="subtitle1">
                  {t('SEARCH')}: {audienceFilter.globalSearch}
                </Typography>
              )}

              {hasValidFilters && (
                <>
                  <Typography variant="subtitle1" sx={{ mt: 2 }}>
                    {t('ADVANCED_FILTER')}
                  </Typography>

                  <TableContainer sx={{ mt: 1 }}>
                    <Table size="small">
                      <TableHead>
                        <TableRow>
                          <TableCell>
                            <strong>{t('FIELD')}</strong>
                          </TableCell>
                          <TableCell>
                            <strong>{t('FILTER_TYPE')}</strong>
                          </TableCell>
                          <TableCell>
                            <strong>{t('VALUE')}</strong>
                          </TableCell>
                        </TableRow>
                      </TableHead>

                      <TableBody>
                        {validFilters.map((filter: any, index: number) => (
                          <TableRow key={index}>
                            <TableCell>{filter.fieldname || '—'}</TableCell>
                            <TableCell>{filter.filterType}</TableCell>
                            <TableCell>{filter.value || '—'}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </TableContainer>
                </>
              )}
            </Card>
          )}

          {currentCampaign && (
            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
              <IPhoneFrame channelType={channelType}>
                {channelType === 'WHATSAPP' && (
                  <WhatsAppTemplates
                    templates={[currentCampaign?.template]}
                    selectedVariables={flattenCampaignFieldsVal(currentCampaign?.templateVariables)}
                  />
                )}

                {channelType === 'LINE' && (
                  <LineTemplatePreview templateData={currentCampaign.template} />
                )}
              </IPhoneFrame>
            </Box>
          )}
        </Box>
      </Grid>

      {/* RIGHT SIDE */}
      <Grid item xs={12} md={8}>
        <Card sx={{ my: 3, p: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Typography variant="h5" sx={{ flexGrow: 1 }}>
              {t('AUDIENCE')}
            </Typography>
          </Box>

          <TableCustom
            columns={TABLE_HEAD}
            customTabs={customTabs}
            data={audienceList}
            editHref={(id: string) => paths.contact.details(id)}
            isSelectRowPremission={false}
            selectRowPremission={false}
            currentModule=""
            tabFilters
            {...tableConfig}
            moduleName="campaign"
            isShowCreateBtn={false}
          />
        </Card>
      </Grid>
    </Grid>
  );
}

export default CampaignDetail;
