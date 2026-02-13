import React from 'react';
import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import CallLogListView from './components/call-logs/components/call-log-table-view';

export default function Page() {
  const { t } = useTranslate('navbar');
  const metadata = { title: `Call | Report - ${CONFIG.appName}` };

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('CALL_LOGS')}`}
        breadcrumbsLink={[
          { name: `${t('REPORT')}`, href: paths.report.root, disabled: true },
          { name: `${t('CALL_LOGS')}`, href: paths.report['call-logs'] },
        ]}
        components={<CallLogListView />}
      />
    </>
  );
}
