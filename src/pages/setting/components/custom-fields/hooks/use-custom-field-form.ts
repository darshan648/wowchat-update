import type { RootState } from 'src/redux/store';

import { z } from 'zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { _fieldTypeEnum } from 'src/utils/constants';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';

import type { IFieldItem } from '../slice/customFieldApi';

// ----------------------------------------------------------------------

export interface ICustomFieldType {
  label: string;
  description: string;
  type: string;
  options?: string[];
  toggleRegex?: boolean;
  pattern?: string;
  isRequired?: boolean;
  isVisible?: boolean;
  isDisabled?: boolean;
}

export interface IHandleSubmitData extends ICustomFieldType {
  id?: string;
  createdById?: string;
  modifiedById?: string;
}

// ----------------------------------------------------------------------

const { TEXT, SELECT, MULTI_SELECT } = _fieldTypeEnum;

const CustomFieldSchema = (t: any) =>
  z
    .object({
      label: z
        .string()
        .min(1, { message: `${t('LABEL')} ${t('IS_REQUIRED')}` })
        .max(100, { message: `${t('LABEL')} ${t('LONG_MSG_VALIDATION').replace('{NUM}', '100')}` }),
      description: z
        .string()
        .min(1, { message: `${t('DESCRIPTION')} ${t('IS_REQUIRED')}` })
        .max(200, {
          message: `${t('DESCRIPTION')} ${t('LONG_MSG_VALIDATION').replace('{NUM}', '200')}`,
        }),
      type: z.string().min(1, { message: `${t('TYPE')} ${t('IS_REQUIRED')}` }),
      options: z.array(z.string()).optional(),
      toggleRegex: z.boolean().optional(),
      pattern: z.string().optional(),
      isRequired: z.boolean().optional(),
      isVisible: z.boolean().optional(),
      isDisabled: z.boolean().optional(),
    })
    .superRefine((data, ctx) => {
      if (
        (data.type === SELECT || data.type === MULTI_SELECT) &&
        (!data.options || data.options.length === 0)
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options'],
          message: t('OPTIONS_REQUIRED_FOR_SELECT'),
        });
      }
      if (data.pattern && data.pattern.trim() !== '') {
        try {
          new RegExp(data.pattern);
        } catch {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ['pattern'],
            message: 'Invalid regular expression pattern',
          });
        }
      }
    });

interface Props {
  open: boolean;
  onClose: () => void;
  selectedRecord: IFieldItem | undefined;
  handleSubmitData: (field: any) => void;
  currentModule: string;
}

export function useCustomFieldForm({
  open,
  onClose,
  selectedRecord,
  handleSubmitData,
  currentModule,
}: Props) {
  const { t } = useTranslate('translation');
  const { loginApiData } = useAppSelector((state: RootState) => state.auth);

  const defaultValues = {
    label: '',
    description: '',
    type: TEXT,
    options: [],
    toggleRegex: false,
    pattern: '',
    isRequired: true,
    isVisible: true,
    isDisabled: false,
  };

  function convertNullToString(obj: any) {
    return Object.fromEntries(
      Object.entries(obj).map(([key, value]) => [key, value === null ? '' : value])
    );
  }

  const methods = useForm<any>({
    resolver: zodResolver(CustomFieldSchema(t)),
    defaultValues,
  });

  const { reset, handleSubmit, watch, setValue } = methods;

  const fieldType = watch('type');
  const toggleRegex = watch('toggleRegex');
  const isRequired = watch('isRequired');
  const isVisible = watch('isVisible');
  const isDisabled = watch('isDisabled');

  // Handle cross-field logic
  useEffect(() => {
    if (isRequired) {
      setValue('isVisible', true);
      setValue('isDisabled', false);
    }
  }, [isRequired, setValue]);

  useEffect(() => {
    if (isDisabled || !isVisible) {
      setValue('isRequired', false);
    }
  }, [isDisabled, isVisible, setValue]);

  useEffect(() => {
    if (!isVisible) {
      setValue('isRequired', false);
      setValue('isDisabled', false);
    }
  }, [isVisible, setValue]);

  useEffect(() => {
    if (open) {
      if (selectedRecord) {
        const resetData = convertNullToString({
          ...selectedRecord,
          toggleRegex: !!selectedRecord.validation?.pattern,
          pattern: selectedRecord.validation?.pattern ?? '',
          isVisible: selectedRecord.isVisible ?? true,
          isDisabled: selectedRecord.isDisabled === true,
          isRequired: selectedRecord.isRequired === true,
        });
        reset(resetData);
      } else {
        reset(defaultValues);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, selectedRecord, reset]);

  const onSubmit = handleSubmit((data) => {
    const loginUserId = loginApiData && 'id' in loginApiData ? loginApiData.id : '';

    const validation = {
      minLength: data.type === TEXT && data.toggleRegex ? 3 : null,
      maxLength: data.type === TEXT && data.toggleRegex ? 50 : null,
      pattern: data.type === TEXT && data.toggleRegex ? data.pattern || '' : null,
    };

    // Construct precise payload without extra UI fields
    const { toggleRegex: _, pattern: __, options: dataOptions, ...rest } = data;

    const payload = {
      ...rest,
      options: [SELECT, MULTI_SELECT].includes(data.type) ? dataOptions : [],
      isVisible: !!data.isVisible,
      validation,
      ...(selectedRecord
        ? { id: selectedRecord.id, modifiedById: loginUserId, module: selectedRecord.module }
        : { createdById: loginUserId, module: currentModule }),
    };

    handleSubmitData(payload);
  });

  return {
    methods,
    onSubmit,
    fieldType,
    toggleRegex,
  };
}
