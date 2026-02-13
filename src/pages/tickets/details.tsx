import { toast } from 'sonner';
import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';

import { paths } from 'src/routes/paths';
import { useParams } from 'src/routes/hooks';

import { getAssigneName } from 'src/utils/commonUtils';

import { CONFIG } from 'src/global-config';
import { useTranslate } from 'src/locales';
import { useCustomField } from 'src/pages/setting/hooks/use-custom-field';

import { DetailsPageCommon } from 'src/components/details/details';

import { TicketDetails } from './components/ticket-details';
import { useGetTicketDtlMutation } from './slice/ticketApi';

import type { ITicket } from './tickets.types';

// ----------------------------------------------------------------------

const metadata = { title: `Ticket Details | Ticket - ${CONFIG.appName}` };

export default function TicketDetailsPage() {
  const { t } = useTranslate('translation');
  const { id = '' } = useParams();

  const { _fieldList: customFieldDefs } = useCustomField({ moduleName: 'ticket' });
  const [getTicketDetail] = useGetTicketDtlMutation();

  const [currentTicket, setCurrentTicket] = useState<ITicket | null>(null);
  const [loadingTicket, setLoadingTicket] = useState(true);

  const ticketUpdateHandler = (updatedData: ITicket) => {
    setCurrentTicket(updatedData);
  };

  useEffect(() => {
    if (id) {
      setLoadingTicket(true);

      getTicketDetail(id)
        .unwrap()
        .then((res: { data?: { ticket?: ITicket | undefined } | undefined }) => {
          const ticketDetail: ITicket | null = res?.data?.ticket ?? null;

          if (ticketDetail) {
            const updatedTicket = {
              ...ticketDetail,
              // 👇 Merge and compute new fields safely
              assignUserListName:
                ticketDetail.TicketAssign?.map((assign: any) =>
                  getAssigneName(
                    assign.assignedType === 'USER' ? assign.assignedUser : assign.assignedTeam,
                    assign.assignedType
                  )
                ) ?? [],

              TicketAssign:
                ticketDetail.TicketAssign?.map((assign: any) => ({
                  ...(assign.assignedUser || {}),
                  ...(assign.assignedTeam || {}),
                  assignedType: assign.assignedType,
                })) ?? [],
              customFields: customFieldDefs.map((def: any) => ({
                ...def,
                values: ticketDetail.customData?.[def.name || def.id] || '',
              })),
            };

            setCurrentTicket(updatedTicket);
          } else {
            setCurrentTicket(null);
          }
        })
        .catch(() => {
          toast.error('Ticket Detail Not Found.');
        })
        .finally(() => {
          setLoadingTicket(false);
        });
    }

    // Cleanup on unmount or id change
    return () => {
      setCurrentTicket(null);
      setLoadingTicket(true);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, customFieldDefs]);

  return (
    <>
      <Helmet>
        <title> {metadata.title}</title>
      </Helmet>

      <DetailsPageCommon
        heading={currentTicket?.title || 'Unknown'}
        backHref={paths.ticket.root}
        breadcrumbsLink={[
          { name: `${t('TICKETS')}`, href: paths.ticket.root },
          { name: currentTicket?.title || 'Unknown' },
        ]}
        components={
          <TicketDetails
            currentTicket={currentTicket}
            loadingTicket={loadingTicket}
            ticketUpdateHandler={ticketUpdateHandler}
          />
        }
      />
    </>
  );
}
