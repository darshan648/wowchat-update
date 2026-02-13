import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';

import { toast } from 'src/components/snackbar';

import { useAddDidMutation, useUpdateDidMutation, useGetDidNumberMutation } from '../slice/didApi';

// ----------------------------------------------------------------------

interface UseDidManageFormProps {
  open: boolean;
  onClose: () => void;
  selectedUser?: any;
  getDidListFunc: () => void;
}

export function useDidManageForm({
  open,
  onClose,
  selectedUser,
  getDidListFunc,
}: UseDidManageFormProps) {
  const { t } = useTranslate('translation');
  const [addDid] = useAddDidMutation();
  const [updateDid] = useUpdateDidMutation();
  const [getDidNumber] = useGetDidNumberMutation();

  const [didDetail, setDidDetail] = useState<any>(null);

  const fldList = [
    { name: 'DidType', required: true },
    { name: 'assignedId', required: true },
  ];

  const DidManageSchema = validationSchema(fldList, t);

  const defaultValues = {
    DidType: '',
    assignedId: null,
    didNo: '',
  };

  const methods = useForm<any>({
    resolver: zodResolver(DidManageSchema),
    defaultValues,
    values: selectedUser
      ? {
          DidType: selectedUser.metadata?.tag || '',
          assignedId: selectedUser.teamId
            ? { id: selectedUser.teamId, name: selectedUser.team }
            : null,
          didNo: selectedUser.didNo || '',
        }
      : defaultValues,
  });

  const { reset, handleSubmit, setValue } = methods;

  useEffect(() => {
    if (!open) {
      reset();
      setDidDetail(null);
      return;
    }

    if (selectedUser) {
      setDidDetail({ did: selectedUser.didNo });
      setValue('didNo', selectedUser.didNo || '');
      return;
    }

    const fetchDidNumbers = async () => {
      try {
        const getDidPayload = {
          limit: 1,
          status: ['instock'],
          tags_any: ['011', '9200', '800'],
        };
        const response = await getDidNumber(getDidPayload).unwrap();
        const firstDid = response.data.dids[0];
        setDidDetail(firstDid);
        setValue('didNo', firstDid?.did || '');
        toast.success(t('DID_NO_FETCH_SUCCESSFULLY'));
      } catch (error) {
        console.error('❌ Error fetching DID numbers:', error);
        toast.error(t('UNABLE_TO_FETCH_DID'));
      }
    };

    fetchDidNumbers();
  }, [open, selectedUser, getDidNumber, reset, setValue, t]);

  const onSubmit = handleSubmit(async (data: any) => {
    const payload: any = {
      DidType: data.DidType,
      didNo: didDetail ? didDetail.did : '',
      teamId: data.assignedId.id,
      metaData: didDetail,
    };

    try {
      if (selectedUser) {
        payload.id = selectedUser.id;
        await updateDid(payload).unwrap();
        toast.success(t('DID_UPDATED_SUCCESSFULLY'));
      } else {
        await addDid(payload).unwrap();
        toast.success(t('DID_ADDED_SUCCESSFULLY'));
      }
      onClose();
      getDidListFunc();
    } catch (error) {
      const errorMsg = selectedUser ? t('DID_UPDATION_FAILED') : t('DID_CREATION_FAILED');
      toast.error(errorMsg);
      console.error('Error submitting DID:', error);
    }
  });

  return {
    methods,
    onSubmit,
    didDetail,
  };
}
