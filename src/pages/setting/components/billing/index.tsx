import React from 'react';
import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import BillingView from './features/billing-dashboard';

export default function BillingPage() {
  const { t } = useTranslate('navbar');
  const metadata = { title: `Billing | Dashboard - ${CONFIG.appName}` };

  return (
    <>
      <Helmet>
        <title>{metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={t('BILLING')}
        breadcrumbsLink={[
          { name: `${t('SETTING')}`, href: paths.setting.root, disabled: true },
          { name: `${t('BILLING')}`, href: paths.setting.billing.root }, // 👈 Make sure this path exists
        ]}
        components={<BillingView />}
      />
    </>
  );
}
