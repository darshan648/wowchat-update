import { toast } from 'sonner';
import { useState, useEffect } from 'react';

import { convertUTCToLocal } from 'src/utils/format-time';

import { useUpdateTicketMutation } from '../slice/ticketApi';

import type { ITicket } from '../tickets.types';

export function useTicketUpdater(args: {
  currentTicket: ITicket | null;
  ticketUpdateHandler: (updatedData: ITicket) => void;
  loginUserId?: string | null;
  t: (key: string) => string;
}) {
  const { currentTicket, ticketUpdateHandler, loginUserId, t } = args;

  const [updateTicket, { isLoading: isUpdating }] = useUpdateTicketMutation();
  const [updatingFieldKey, setUpdatingFieldKey] = useState<string | null>(null);
  const [localTicket, setLocalTicket] = useState<ITicket | null>(currentTicket);

  useEffect(() => {
    if (currentTicket) {
      const formattedDate = (value: string) => convertUTCToLocal(value);
      const updatedTicket = {
        ...currentTicket,
        createdAt: `${formattedDate(currentTicket.createdAt)?.date} ${formattedDate(currentTicket.createdAt).time}`,
      };
      setLocalTicket(updatedTicket);
    }
  }, [currentTicket]);

  const handleSubmit = async (singleFieldData: Record<string, unknown>): Promise<boolean> => {
    const fieldName = Object.keys(singleFieldData)[0];
    const isCustomField = fieldName?.toLowerCase().startsWith('cf_') ?? false;

    setUpdatingFieldKey(fieldName);

    try {
      await updateTicket({
        id: currentTicket?.id ?? '',
        updates: {
          ...(isCustomField ? { customFields: singleFieldData } : singleFieldData),
          modifiedById: loginUserId ?? undefined,
        } as any,
      }).unwrap();

      setLocalTicket((prev) => {
        if (!prev) return prev;

        if (isCustomField) {
          const updatedTicket: ITicket = {
            ...prev,
            customFields: (prev.customFields ?? []).map((f) =>
              f.name === fieldName ? { ...f, values: singleFieldData[fieldName] } : f
            ),
          };
          ticketUpdateHandler(updatedTicket);
          return updatedTicket;
        }

        const updatedTicket: ITicket = { ...prev, ...(singleFieldData as any) };
        ticketUpdateHandler(updatedTicket);
        return updatedTicket;
      });

      toast.success(t('TICKET_UPDATED_SUCCESSFULLY'));
      return true;
    } catch (err: any) {
      toast.error(err?.data?.message || 'Something went wrong');
      return false;
    } finally {
      setUpdatingFieldKey(null);
    }
  };

  return { localTicket, isUpdating, updatingFieldKey, handleSubmit };
}
