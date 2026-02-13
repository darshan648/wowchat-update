import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/global-config';

import { View403 } from './view';

// ----------------------------------------------------------------------

const metadata = { title: `403 page not found! | Error - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <View403 />
    </>
  );
}
