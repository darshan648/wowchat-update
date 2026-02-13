import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import TeamDetails from './components/TeamDetail';
import { useGetTeamDtlMutation } from './slice/teamApi';

import type { ITeamItem } from '../../setting.types';

// ----------------------------------------------------------------------

const metadata = { title: `Team Details | Team - ${CONFIG.appName}` };

export default function TeamDetailsPage() {
  const { t } = useTranslate('navbar');
  const { id = '' } = useParams();

  const [getTeamDtl, { isLoading }] = useGetTeamDtlMutation();

  const [currentTeam, setCurrentTeam] = useState<ITeamItem | null>(null);

  useEffect(() => {
    if (id) {
      getTeamDtl({ id })
        .unwrap()
        .then(async (res) => {
          const updatedList = {
            ...res,
            teamName: res?.name || '',
            users: res?.users?.map((userObj: any) => {
              const user = userObj.user;
              return {
                ...user,
                isUser: true,
                name: `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim(),
              };
            }),
          };

          setCurrentTeam(updatedList);
        })
        .catch(() => {
          toast.error('Team Detail Not Found.');
        });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  return (
    <>
      <Helmet>
        <title>{metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={currentTeam?.teamName || 'Unknown'}
        backHref={paths.setting.teams.root}
        breadcrumbsLink={[
          { name: `${t('SETTING')}`, href: paths.setting.teams.root, disabled: true },
          { name: `${t('TEAMS')}`, href: paths.setting.teams.root },
          { name: currentTeam?.teamName || 'Unknown' },
        ]}
        components={<TeamDetails currentTeam={currentTeam} isLoading={isLoading} />}
      />
    </>
  );
}
