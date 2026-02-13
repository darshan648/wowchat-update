import { Helmet } from 'react-helmet-async';

import { useTheme, useMediaQuery } from '@mui/material';

import { CONFIG } from 'src/global-config';

import { DetailsPageCommon } from 'src/components/details/details';

import { ChatView } from './components/chat-view';

// ----------------------------------------------------------------------

const metadata = { title: `Inbox  - ${CONFIG.appName}` };

export default function Page() {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon components={<ChatView />} disableDashboardPadding={isMobile} />
    </>
  );
}
