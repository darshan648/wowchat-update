import { useTranslate } from 'src/locales';

import { FormDrawer } from 'src/components/form-drawer/form-drawer';
import { FieldsRenderer } from 'src/components/field-renderer/field-renderer';

import { useCustomLabelForm } from '../hooks/use-custom-label-form';
import { customLabelFormConfig } from '../config/custom-label-form.config';

import type { ILabel } from '../labels.types';

type Props = {
  open: boolean;
  title?: string;
  onClose: () => void;
  selectedUser?: ILabel;
  handleSubmitData: (data: ILabel) => void;
};

export function CustomLabelAddEditForm({
  open,
  onClose,
  title = 'Create Custom Label',
  selectedUser,
  handleSubmitData,
}: Props) {
  const { t } = useTranslate('translation');

  const { methods, onSubmit } = useCustomLabelForm({
    selectedUser,
    handleSubmitData,
  });

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title={title}
      methods={methods}
      onSubmit={onSubmit}
      formId="label-form"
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
      {customLabelFormConfig.map((section, index) => (
        <FieldsRenderer key={index} fields={section.fields} control={methods.control} useGrid />
      ))}
    </FormDrawer>
  );
}
