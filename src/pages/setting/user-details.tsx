import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';

import { removeTenantIdLS } from 'src/utils/localStorageUtils';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

import { DetailsPageCommon } from 'src/components/details/details';

import { useGetUserDtlMutation } from './components/users/slice/userApi';
import { UserDetailsForm } from './components/users/components/user-details-form';

// ----------------------------------------------------------------------

const metadata = { title: `User Details |  User | Setting - ${CONFIG.appName}` };

export default function UserDetailsPage() {
  const { t } = useTranslate('navbar');
  const { id = '' } = useParams();

  const [getUserDtl, { isLoading }] = useGetUserDtlMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    if (id) {
      getUserDtl(id)
        .unwrap()
        .then(async (res) => {
          const companyDtl = res ?? null;
          if (companyDtl.ProfileURL) {
            const { data: uploadFileUrl } = await getMediaUrl({
              fileName: companyDtl?.ProfileURL ?? '',
            });
            setCurrentUser(companyDtl ? { ...companyDtl, ProfileURL: uploadFileUrl } : null);
            return;
          }
          setCurrentUser(companyDtl ? { ...companyDtl } : null);
        })
        .catch((err) => {
          toast.error('User Detail Not Found.');
        });
    }

    return () => {
      removeTenantIdLS();
      setCurrentUser(null); // Reset currentUser on unmount
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={currentUser?.firstName || currentUser?.lastName || currentUser?.email || 'Unknown'}
        backHref={paths.setting.user.root}
        breadcrumbsLink={[
          { name: `${t('USERS')}`, href: paths.setting.user.root },
          {
            name:
              currentUser?.firstName || currentUser?.lastName || currentUser?.email || 'Unknown',
          },
        ]}
        components={<UserDetailsForm currentUser={currentUser} isLoading={isLoading} />}
      />
    </>
  );
}
