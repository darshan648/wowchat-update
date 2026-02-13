import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import LineTemplateView from './components/list/line-template-list';

// import { ContactListView } from './components/contact-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `LineTemplate  - ${CONFIG.appName}` };

export default function Page() {
  const { t } = useTranslate('translation');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('LINE_TEMPLATE')}`}
        breadcrumbsLink={[{ name: `${t('LINE_TEMPLATE')}`, href: paths.setting.lineTemplate.root }]}
        components={<LineTemplateView />}
      />
    </>
  );
}
