import React from 'react';
import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import DidManageListView from './components/did-manage-list-view';

export default function Page() {
  const { t } = useTranslate('navbar');
  const metadata = { title: `Setting | Dashboard - ${CONFIG.appName}` };
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('DID_MANAGE')}`}
        breadcrumbsLink={[
          { name: `${t('SETTING')}`, href: paths.setting.root, disabled: true },
          { name: `${t('DID_MANAGE')}`, href: paths.setting['did-manage'] },
        ]}
        components={<DidManageListView />}
      />
    </>
  );
}
