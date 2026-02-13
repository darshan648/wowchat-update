import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { UserProfileForm } from './components/users/components/user-profile-form';

// ----------------------------------------------------------------------

const metadata = { title: `User Profile | Setting- ${CONFIG.appName}` };

export default function Page() {
  const { t } = useTranslate('navbar');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('USER_PROFILE')}`}
        breadcrumbsLink={[{ name: `${t('USER_PROFILE')}`, href: paths.setting.root }]}
        components={<UserProfileForm />}
      />
    </>
  );
}
