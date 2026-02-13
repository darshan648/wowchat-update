import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/global-config';

import { ResetPasswordView } from './components/reset-password/ResetPasswordView';

// ----------------------------------------------------------------------

const metadata = { title: `Reset password - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <ResetPasswordView />
    </>
  );
}
