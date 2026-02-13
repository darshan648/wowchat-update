import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { WebhookListView } from './components/webhook-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Webhook | Setting- ${CONFIG.appName}` };

export default function Page() {
  const { t } = useTranslate('navbar');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('WEBHOOK')}`}
        breadcrumbsLink={[{ name: `${t('WEBHOOK')}`, href: paths.form.root }]}
        components={<WebhookListView />}
      />
    </>
  );
}
