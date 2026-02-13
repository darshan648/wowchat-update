import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';

interface UseTemplateFormProps {
  open: boolean;
  selectedTemplate?: any;
}

export function useTemplateForm({ open, selectedTemplate }: UseTemplateFormProps) {
  const { t } = useTranslate('translation');

  const fldList = [
    { name: 'templateName', required: true },
    { name: 'templateMsg', required: true },
  ];

  const templateSchema = validationSchema(fldList, t);

  const defaultValues = {
    templateName: '',
    templateMsg: '',
  };

  const methods = useForm({
    mode: 'all',
    resolver: zodResolver(templateSchema),
    defaultValues,
    values: { ...defaultValues, ...selectedTemplate },
  });

  const onSubmit = async (data: any) => {
    console.info('Template Form Submitted => ', data);
  };

  return {
    methods,
    onSubmit,
  };
}
