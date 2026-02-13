import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/global-config';

import { VerifyView } from './components/verify/VerifyView';

// ----------------------------------------------------------------------

const metadata = { title: `Verify - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <VerifyView />
    </>
  );
}
