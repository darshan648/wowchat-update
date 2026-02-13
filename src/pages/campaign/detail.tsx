import React, { useEffect } from 'react';
import { useParams } from 'react-router';
import { Helmet } from 'react-helmet-async';

import { Box, Stack, Typography, CircularProgress } from '@mui/material';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import CampaignDetail from './components/campaignDetail';
import { useGetCampaignDetailsMutation } from './slice/campaignApi';

const metadata = { title: `Campaign Details | Campaign - ${CONFIG.appName}` };

type TabItem = {
  value: string;
  label: string;
  color: 'default' | 'success' | 'warning' | 'error' | 'info';
  count: number;
};

const baseTabs: Omit<TabItem, 'count'>[] = [
  { value: 'ALL', label: 'ALL', color: 'default' },
  { value: 'SENT', label: 'SENT', color: 'info' },
  { value: 'DELIVERED', label: 'DELIVERED', color: 'warning' },
  { value: 'READ', label: 'SEEN', color: 'success' },
  { value: 'FAILED', label: 'FAILED', color: 'error' },
];

type StatusCounts = Record<string, number>;

function generateCampaignTabs(statusCounts: StatusCounts, totalCount: number): TabItem[] {
  return baseTabs.map((tab) => ({
    ...tab,
    count:
      tab.value === 'ALL'
        ? totalCount
        : statusCounts[tab.value.toUpperCase()] || statusCounts[tab.value] || 0,
  }));
}

function Page() {
  const { t } = useTranslate('navbar');
  const { id = '' } = useParams();

  const [campaignDeatil, { isLoading }] = useGetCampaignDetailsMutation();
  const [currentCampaign, setCurrentDetail] = React.useState<any>(null);
  const [tabs, setTabs] = React.useState<TabItem[]>([]);

  useEffect(() => {
    if (!id) return;

    campaignDeatil(id)
      .unwrap()
      .then((res: any) => {
        const campaignDetail = res?.data?.campaign?.campaign ?? null;
        setCurrentDetail(campaignDetail);

        const customTabs = generateCampaignTabs(
          res?.data?.campaign?.statusCounts.counts || {},
          res?.data?.campaign?.statusCounts.total || 0
        );

        setTabs(customTabs);
      })
      .catch((err) => {
        console.error(err);
      });
  }, [id]);

  // Loading indicator (optional)
  if (isLoading && !currentCampaign) {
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
        heading={currentCampaign?.title || t('UNKNOWN')}
        backHref={paths.campaign.root}
        breadcrumbsLink={[
          { name: `${t('CAMPAIGN')}`, href: paths.campaign.root },
          { name: currentCampaign?.title },
        ]}
        components={
          <CampaignDetail
            currentCampaign={currentCampaign}
            customTabs={tabs}
            isLoading={isLoading}
          />
        }
      />
    </>
  );
}

export default Page;
