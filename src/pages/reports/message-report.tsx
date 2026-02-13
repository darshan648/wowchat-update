import React from 'react';
import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import MessageChartView from './components/message/components/message-chart-view';

export default function Page() {
  const { t } = useTranslate('navbar');
  const metadata = { title: `Message | Report - ${CONFIG.appName}` };

  return (
    <>
      <Helmet>
        <title>{metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={t('MESSAGE_REPORT')}
        breadcrumbsLink={[
          { name: t('REPORT'), href: paths.report.root, disabled: true },
          { name: t('MESSAGE_REPORT'), href: paths.report['message-report'] },
        ]}
        components={<MessageChartView />}
      />
    </>
  );
}
