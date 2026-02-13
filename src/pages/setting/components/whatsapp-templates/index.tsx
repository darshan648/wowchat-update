import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import WhatsappTamplateListView from './components/whatsapp-template-list-view';

const metadata = { title: `Setting | Dashboard - ${CONFIG.appName}` };

export default function Page() {
  const { t } = useTranslate('navbar');
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('WHATSAPP_TEMPLATE_SYNC')}`}
        breadcrumbsLink={[
          { name: `${t('SETTING')}`, href: paths.setting.root, disabled: true },
          { name: `${t('WHATSAPP_TEMPLATE_SYNC')}`, href: paths.setting['whatsapp-template'].add },
        ]}
        components={<WhatsappTamplateListView channelType="WHATSAPP" />}
      />
    </>
  );
}
