import { useParams } from 'react-router';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import { Box, Stack, Typography, CircularProgress } from '@mui/material';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { useGetLineTemplateDtlMutation } from './slice/linetemplateapi';
import LineTemplateForm from './components/forms/linetemplate-edit-form';

// import { ContactListView } from './components/contact-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Line Template Edit - ${CONFIG.appName}` };

export default function LineTemplateEdit() {
  const { t } = useTranslate('translation');

  const [getChannelDetail, { isLoading }] = useGetLineTemplateDtlMutation();
  const [currnetTemplate, setCurrentTemplate] = useState<any>(null);
  const { id = '' } = useParams();

  useEffect(() => {
    if (!id) return;

    getChannelDetail(id)
      .unwrap()
      .then(async (res: any) => {
        const channelDtl = res?.data ?? {};
        // Update state with merged data
        setCurrentTemplate({
          ...channelDtl,
        });
      })
      .catch((err: any) => {
        console.error('Error fetching channel detail:', err);
      });
  }, [id]);

  // Loading indicator (optional)
  if (isLoading && !currnetTemplate) {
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

  // Show error page if contact is not assigned or not found

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('LINE_TEMPLATE_Edit')}`}
        breadcrumbsLink={[
          { name: `${t('LINE_TEMPLATE')}`, href: paths.setting.lineTemplate.root },
          {
            name: `${(currnetTemplate?.components?.template?.title || currnetTemplate?.name || '') ?? ''}`.trim(),
          },
        ]}
        components={<LineTemplateForm data={currnetTemplate} isLoading={isLoading} />}
      />
    </>
  );
}
