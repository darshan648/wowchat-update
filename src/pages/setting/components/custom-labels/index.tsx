import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { CustomLabelListView } from './components/custom-label-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Custom Labels | Setting- ${CONFIG.appName}` };

export default function Page() {
  const { t } = useTranslate('navbar');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('CUSTOM_LABELS')}`}
        breadcrumbsLink={[
          { name: `${t('SETTING')}`, href: paths.setting.root, disabled: true },
          { name: `${t('CUSTOM_LABELS')}`, href: paths.setting.root },
        ]}
        components={<CustomLabelListView />}
      />
    </>
  );
}
