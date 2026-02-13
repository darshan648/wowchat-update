import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { UsersListView } from './components/users-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Users | Setting- ${CONFIG.appName}` };

export default function Page() {
  const { t } = useTranslate('navbar');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('USERS')}`}
        breadcrumbsLink={[
          { name: `${t('SETTING')}`, href: paths.setting.root, disabled: true },
          { name: `${t('USERS')}`, href: paths.setting.root },
        ]}
        components={<UsersListView />}
      />
    </>
  );
}
