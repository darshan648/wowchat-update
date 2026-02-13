import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/global-config';

import { UpdatePasswordView } from './components/update-password/UpdatePasswordView';

// ----------------------------------------------------------------------

const metadata = { title: `Update password - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <UpdatePasswordView />
    </>
  );
}
