import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';

import { getAssigneName } from 'src/utils/commonUtils';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useCustomField } from 'src/pages/setting/hooks/use-custom-field';

import { DetailsPageCommon } from 'src/components/details/details';

import { AccountDetails } from './components/account-details';
import { useGetAccountDtlMutation } from './slice/accountsApi';

import type { IAccount } from './accounts.types';

// ----------------------------------------------------------------------

const metadata = { title: `Account Details | Account - ${CONFIG.appName}` };

export default function AccountDetailsPage() {
  const { t } = useTranslate('navbar');
  const { id = '' } = useParams();

  const { _fieldList: customFieldDefs } = useCustomField({ moduleName: 'company' });
  const [getAccountDtl, { isLoading }] = useGetAccountDtlMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  const [currentUser, setCurrentUser] = useState<IAccount | null>(null);

  useEffect(() => {
    if (!id) return;

    getAccountDtl(id)
      .unwrap()
      .then(async (res) => {
        const companyDtl = res?.data?.company ?? null;

        if (!companyDtl) {
          setCurrentUser(null);
          return;
        }

        // process company details like in updatedList
        const updatedCompanyDtl = {
          ...companyDtl,
          // ensure ProfileURL is fetched properly
          ProfileURL: companyDtl.ProfileURL
            ? (await getMediaUrl({ fileName: companyDtl.ProfileURL }))?.data || null
            : null,

          // format phone
          phone:
            companyDtl.phone && !companyDtl.phone.includes('+')
              ? `+${companyDtl.phone}`
              : (companyDtl.phone ?? ''),

          // map assign user list names
          assignUserListName:
            companyDtl.CompanyAssign?.map((company: any) =>
              getAssigneName(
                company.assignedType === 'USER' ? company.assignedUser : company.assignedTeam,
                company.assignedType
              )
            ) ?? [],

          // merge assigned user/team details
          CompanyAssign:
            companyDtl.CompanyAssign?.map((company: any) => ({
              ...(company.assignedUser || {}),
              ...(company.assignedTeam || {}),
              assignedType: company.assignedType,
            })) ?? [],

          customFields: customFieldDefs.map((def: any) => ({
            ...def,
            values: companyDtl.customData?.[def.name || def.id] || '',
          })),
        };

        setCurrentUser(updatedCompanyDtl);
      })
      .catch(() => {
        toast.error('Account Detail Not Found.');
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, customFieldDefs]);

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={currentUser?.name || 'Unknown'}
        backHref={paths.account.root}
        breadcrumbsLink={[
          { name: `${t('ACCOUNTS')}`, href: paths.account.root },
          { name: currentUser?.name || 'Unknown' },
        ]}
        components={
          <AccountDetails
            currentUser={currentUser}
            isLoading={isLoading}
            setCurrentUser={setCurrentUser}
          />
        }
      />
    </>
  );
}
