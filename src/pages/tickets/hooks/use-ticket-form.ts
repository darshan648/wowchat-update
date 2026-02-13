import type { RootState } from 'src/redux/store';
import type { IQueryParamsState } from 'src/pages/contacts/contacts.types';

import { toast } from 'sonner';
import { useState, useEffect } from 'react';

import { getUpdatedFields } from 'src/utils/data-helpers';
import {
  addAuditFields,
  convertEmptyToNull,
  extractCustomFields,
  buildAssignedPayload,
} from 'src/utils/form-helpers';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useHandleForm } from 'src/hook/useHandleForm';
import { useAssigneeField } from 'src/hook/use-assignee-field';

import { useAttechment } from './useAttechment';
import { type ITicket, defaultFilter, type ITicketCreate } from '../tickets.types';
import { useCreateTicketMutation, useUpdateTicketMutation } from '../slice/ticketApi';

// ----------------------------------------------------------------------

interface UseTicketFormProps {
  open: boolean;
  onClose: () => void;
  selectedTicket?: ITicket;
  setLoader: (loading: boolean) => void;
  pageLimit?: number;
  getTicketsListFunc?: (params: IQueryParamsState) => void;
  handleAddTicket?: () => void;
  currentContactId?: string | null;
  queryParams?: IQueryParamsState;
  isAccountView?: boolean;
  customFields: any[] | [];
}

const fldList = [
  { name: 'title', required: true },
  { name: 'contactId', required: true },
  { name: 'assignUsers', required: true },
  { name: 'status', required: true },
  { name: 'priority', required: true },
  { name: 'description', required: true },
];

export function useTicketForm({
  open,
  onClose,
  selectedTicket,
  setLoader,
  pageLimit,
  getTicketsListFunc,
  handleAddTicket,
  currentContactId = '',
  queryParams = defaultFilter,
  isAccountView = false,
  customFields,
}: UseTicketFormProps) {
  const { t } = useTranslate('translation');
  const [createTicket, { isLoading: isCreating }] = useCreateTicketMutation();
  const [updateTicket, { isLoading: isUpdating }] = useUpdateTicketMutation();
  const loginApiData = useAppSelector((state: RootState) => state.auth.loginApiData);

  const {
    attachments,
    handleAddAttechment,
    attachmentsGCSPath,
    fileSizeError,
    isCreated,
    handleFilesChange,
    loading: attachmentLoading,
    handleFileRemove,
    handleAddGcAttechment,
    handleReset,
  } = useAttechment({ defaultAttechment: selectedTicket ? selectedTicket.attachments : null });

  const [selectedUserAccDtl, setSelectedUserAccDtl] = useState<{
    label: string;
    value: string;
  } | null>(null);

  const { formKey, ...methods } = useHandleForm({
    isDialogOpen: open,
    module: 'ticket',
    fldList,
    customFields,
    selectedRecord: selectedTicket,
  });

  const { handleSubmit, setValue } = methods;

  const { assigneeProps } = useAssigneeField({
    multiFieldAssign: selectedTicket ? selectedTicket?.TicketAssign : undefined,
    setValue: setValue as any,
  });

  useEffect(() => {
    if (open && selectedTicket) {
      const contactName = selectedTicket?.contact
        ? `${selectedTicket.contact.firstName || ''} ${selectedTicket.contact.lastName || ''}`.trim()
        : '';

      setSelectedUserAccDtl({
        label:
          contactName || selectedTicket?.contact?.email || selectedTicket?.contact?.phone || '',
        value: selectedTicket?.contact?.id || '',
      });
    } else {
      setSelectedUserAccDtl(null);
    }
  }, [open, selectedTicket]);

  const onSubmit = handleSubmit(async (data: ITicketCreate) => {
    const customFldData = extractCustomFields(data);

    try {
      const baseData: any = {
        contactId: selectedUserAccDtl?.value ?? '',
        title: data.title.trim(),
        status: data.status,
        priority: data.priority,
        description: data.description,
        customFields: customFldData,
      };

      const userId = loginApiData && 'id' in loginApiData ? loginApiData.id : '';
      Object.assign(baseData, addAuditFields(!!selectedTicket?.id, userId));

      if (attachments.length > 0 && attachmentsGCSPath.length > 0) {
        baseData.fileType = attachmentsGCSPath[0]?.mimeType ?? '';
        baseData.fileUrl = attachmentsGCSPath[0]?.filePath ?? '';
        baseData.filename = attachments[0]?.file?.name ?? '';
      }

      const assignedPayload = buildAssignedPayload(data.assignUsers);
      const ticketPayload = convertEmptyToNull(baseData);

      onClose();

      if (selectedTicket?.id) {
        const updatedAccount = getUpdatedFields(selectedTicket, ticketPayload);
        const allowedFields = [
          'title',
          'contactId',
          'status',
          'priority',
          'description',
          'fileType',
          'filename',
          'fileUrl',
          'customFields',
        ] as const;

        const filteredPayload = Object.keys(updatedAccount)
          .filter((key) => allowedFields.includes(key as any))
          .reduce((obj, key) => {
            obj[key] = (updatedAccount as any)[key];
            return obj;
          }, {} as any);

        if (Object.keys(filteredPayload).length === 0 && !assignedPayload) {
          toast.info(t('NO_CHANGES_DETECTED'));
          return;
        }

        try {
          const res = await updateTicket({
            id: selectedTicket.id,
            updates: {
              ...filteredPayload,
              ...assignedPayload,
            },
          }).unwrap();

          if (res) {
            setLoader(true);
            toast.success(t('TICKET_UPDATED_SUCCESSFULLY'));
          }
        } catch (err: any) {
          toast.error(err?.data?.message || t('TICKET_UPDATION_FAILED'));
        }
      } else {
        await createTicket({ ...ticketPayload, ...assignedPayload })
          .unwrap()
          .then((res: any) => {
            if (res.success) {
              setLoader(true);
              toast.success(t('TICKET_CREATED_SUCCESSFULLY'));
              if (handleAddTicket) {
                handleAddTicket();
                setTimeout(() => handleAddTicket(), 100);
              }
            }
          })
          .catch((err) => {
            toast.error(err?.data?.message || t('TICKET_CREATION_FAILED'));
          });
      }

      if (getTicketsListFunc && pageLimit) {
        const baseFilters = queryParams.filters ?? [];
        const filterField = isAccountView ? 'contact.companyId' : 'contactId';
        const updatedFilters = currentContactId
          ? [...baseFilters, { fieldname: filterField, search: currentContactId }]
          : baseFilters;

        getTicketsListFunc({
          ...queryParams,
          filters: updatedFilters,
          page: queryParams.page || 1,
          limit: pageLimit,
        });
      }
      handleReset();
    } catch (error) {
      console.error('Ticket (onSubmit) Error:', error);
      toast.error(t('TICKET_OPERATION_FAILED'));
    }
  });

  return {
    formKey,
    methods,
    onSubmit,
    isLoading: isCreating || isUpdating,
    attachmentProps: {
      attachments,
      attachmentsGCSPath,
      fileSizeError,
      isCreated,
      attachmentLoading,
      handleAddAttechment,
      handleAddGcAttechment,
      handleFileRemove,
      handleFilesChange,
      handleReset,
    },
    assigneeListProps: assigneeProps,
    contactProps: {
      selectedUserAccDtl,
      setSelectedUserAccDtl,
    },
  };
}
