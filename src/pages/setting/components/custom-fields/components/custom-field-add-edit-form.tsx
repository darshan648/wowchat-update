import { _fieldTypeEnum } from 'src/utils/constants';

import { useTranslate } from 'src/locales';

import { FormDrawer } from 'src/components/form-drawer/form-drawer';
import { FieldsRenderer } from 'src/components/field-renderer/field-renderer';

import { useCustomFieldForm } from '../hooks/use-custom-field-form';
import { customFieldFormConfig } from '../config/custom-field-form.config';

import type { IFieldItem } from '../slice/customFieldApi';
import type { IHandleSubmitData } from '../hooks/use-custom-field-form';

// ----------------------------------------------------------------------

interface Props {
  open: boolean;
  onClose: () => void;
  selectedRecord: IFieldItem | undefined;
  handleSubmitData: (field: IHandleSubmitData) => void;
  isLoader: boolean;
  currentModule: string;
}

const { TEXT, SELECT, MULTI_SELECT } = _fieldTypeEnum;

export function CustomFieldAddEditForm({
  open,
  onClose,
  selectedRecord,
  handleSubmitData,
  isLoader,
  currentModule,
}: Props) {
  const { t } = useTranslate('translation');

  const { methods, onSubmit, fieldType, toggleRegex } = useCustomFieldForm({
    open,
    onClose,
    selectedRecord,
    handleSubmitData,
    currentModule,
  });

  const title = `${selectedRecord?.id ? t('EDIT') : t('CREATE')} ${t('CUSTOM_FIELD')} ${t(
    'FOR_MODULE',
    {
      module: `${String(currentModule).charAt(0).toUpperCase()}${String(currentModule).slice(1)}`,
    }
  )}`;

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title={title}
      methods={methods}
      onSubmit={onSubmit}
      isLoading={isLoader}
      submitText={t('SAVE')}
      headerSx={{
        bgcolor: (theme) => (theme.palette.mode === 'dark' ? 'grey.900' : 'grey.100'),
        color: (theme) => (theme.palette.mode === 'dark' ? 'common.white' : 'text.primary'),
        borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
        borderLeft: (theme) => `4px solid ${theme.palette.primary.main}`,
        py: 2,
        '& .MuiTypography-root': {
          color: (theme) => (theme.palette.mode === 'dark' ? 'common.white' : 'text.primary'),
        },
        '& .MuiIconButton-root': {
          color: (theme) => (theme.palette.mode === 'dark' ? 'common.white' : 'text.primary'),
        },
      }}
    >
      {customFieldFormConfig.map((section, index) => (
        <FieldsRenderer
          key={index}
          fields={section.fields.filter((field) => {
            // Conditional filtering
            if (field.name === 'toggleRegex' && fieldType !== TEXT) return false;
            if (field.name === 'pattern' && (fieldType !== TEXT || !toggleRegex)) return false;
            if (field.name === 'options' && fieldType !== SELECT && fieldType !== MULTI_SELECT)
              return false;
            return true;
          })}
          control={methods.control}
          useGrid
        />
      ))}
    </FormDrawer>
  );
}
