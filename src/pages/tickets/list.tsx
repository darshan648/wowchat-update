import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';

import { DetailsPageCommon } from 'src/components/details/details';

import { TicketListView } from './components/ticket-list-view';

// ----------------------------------------------------------------------

const metadata = { title: `Ticket  - ${CONFIG.appName}` };

export default function TenantListPage() {
  const { t } = useTranslate('translation');

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={`${t('TICKETS')}`}
        breadcrumbsLink={[{ name: `${t('TICKETS')}`, href: paths.ticket.root }]}
        components={<TicketListView />}
      />
    </>
  );
}
