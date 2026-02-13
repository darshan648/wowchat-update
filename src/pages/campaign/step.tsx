import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { CampaignStepView } from './components/campaign-step-view';

// ----------------------------------------------------------------------

const metadata = { title: `Create Campaign | Campaign - ${CONFIG.appName}` };

export default function CampaignStepPage() {
  const { t } = useTranslate('navbar');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('CAMPAIGN')}`}
        breadcrumbsLink={[
          { name: `${t('CAMPAIGN')}`, href: paths.campaign.root },
          { name: `${t('CREATE_CAMPAIGN')}`, href: paths.campaign.step },
        ]}
        components={<CampaignStepView />}
      />
    </>
  );
}
