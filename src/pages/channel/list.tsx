import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { ChannelListView } from './components/channel-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Channel - ${CONFIG.appName}` };

export default function ChannelListPage() {
  const { t } = useTranslate('navbar');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('CHANNEL')}`}
        breadcrumbsLink={[{ name: `${t('CHANNEL')}`, href: paths.channel.root }]}
        components={<ChannelListView />}
      />
    </>
  );
}
