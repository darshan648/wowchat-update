import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import validationSchema from 'src/utils/validationSchema';
import { convertNullToString } from 'src/utils/form-helpers';

import { useTranslate } from 'src/locales';

import type { ILabel } from '../labels.types';

interface UseCustomLabelFormProps {
  selectedUser?: ILabel;
  handleSubmitData: (data: ILabel) => void;
}

export function useCustomLabelForm({ selectedUser, handleSubmitData }: UseCustomLabelFormProps) {
  const { t } = useTranslate('translation');

  const fldList = [
    { name: 'labelName', required: true },
    { name: 'labelDescription', required: false },
    { name: 'labelColor', required: true },
  ];

  const customLabelSchema = validationSchema(fldList, t);

  const defaultValues = {
    labelName: '',
    labelDescription: '',
    labelColor: '#000000',
  };

  const methods = useForm({
    mode: 'all',
    resolver: zodResolver(customLabelSchema),
    defaultValues,
    values: selectedUser
      ? {
          ...defaultValues,
          ...convertNullToString(selectedUser),
          labelColor: selectedUser.labelColor || defaultValues.labelColor,
        }
      : defaultValues,
  });

  const onSubmit = async (data: any) => {
    handleSubmitData({ ...data, id: selectedUser?.id ?? '' } as ILabel);
  };

  return {
    methods,
    onSubmit,
  };
}
