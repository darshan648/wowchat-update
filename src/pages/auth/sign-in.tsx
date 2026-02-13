import { Helmet } from 'react-helmet-async';

import { CONFIG } from 'src/global-config';

import { SignInView } from './components/sign-in/SignInView';

// ----------------------------------------------------------------------

const metadata = { title: `Sign in - ${CONFIG.appName}` };

export default function Page() {
  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <SignInView />
    </>
  );
}
