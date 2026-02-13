import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { TeamsListView } from './components/teams-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Teams | Setting - ${CONFIG.appName}` };

export default function Page() {
  const { t } = useTranslate('navbar');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('TEAMS')}`}
        breadcrumbsLink={[
          { name: `${t('SETTING')}`, href: paths.setting.root, disabled: true },
          { name: `${t('TEAMS')}`, href: paths.setting.root },
        ]}
        components={<TeamsListView />}
      />
    </>
  );
}
