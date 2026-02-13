import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/global-config';

import { PolicyView } from './view';

// ----------------------------------------------------------------------

const metadata = { title: `Privacy policy | ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <PolicyView />
    </>
  );
}
