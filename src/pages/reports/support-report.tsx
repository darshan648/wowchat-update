import React from 'react';
import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { TicketListView } from '../tickets/components/ticket-list-view';

export default function Page() {
  const { t } = useTranslate('navbar');
  const metadata = { title: `Support | Report - ${CONFIG.appName}` };

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('SUPPORT_REPORT')}`}
        breadcrumbsLink={[
          { name: `${t('REPORT')}`, href: paths.report.root, disabled: true },
          { name: `${t('SUPPORT_REPORT')}`, href: paths.report['support-report'] },
        ]}
        components={<TicketListView isSupportReport />}
      />
    </>
  );
}
