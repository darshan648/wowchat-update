import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { LifecycleView } from './components/lifecycle';

// ----------------------------------------------------------------------

const metadata = { title: `Discount | Setting - ${CONFIG.appName}` };

export default function Page() {
  const { t } = useTranslate('navbar');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('LIFECYCLE_STAGES')}`}
        breadcrumbsLink={[
          { name: `${t('LIFECYCLE_STAGES')}`, href: paths.setting.root, disabled: true },
        ]}
        components={<LifecycleView />}
      />
    </>
  );
}
