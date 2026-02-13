import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { TenantListView } from './components/tenant-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Tenant  - ${CONFIG.appName}` };

export default function TenantListPage() {
  const { t } = useTranslate('translation');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('TENANTS')}`}
        breadcrumbsLink={[{ name: `${t('TENANTS')}`, href: paths.tenant.root }]}
        components={<TenantListView />}
      />
    </>
  );
}
