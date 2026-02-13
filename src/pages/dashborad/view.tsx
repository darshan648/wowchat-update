import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/global-config';

import { DetailsPageCommon } from 'src/components/details/details';

import DashboardView from './components/dashboard-view';

// ----------------------------------------------------------------------

const metadata = { title: `Dashboard - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon components={<DashboardView />} />
    </>
  );
}
