import { useTranslate } from 'src/locales';

import { FormDrawer } from 'src/components/form-drawer/form-drawer';
import { FieldsRenderer } from 'src/components/field-renderer/field-renderer';

import { useTemplateForm } from '../../../hooks/use-template-form';
import { templateFormConfig } from '../config/template-form.config';

type Props = {
  open: boolean;
  title?: string;
  onClose: () => void;
  selectedTemplate: any;
};

export function CreateTemplateDialog({
  open,
  onClose,
  title = 'Create Template',
  selectedTemplate,
}: Props) {
  const { t } = useTranslate('translation');

  const { methods, onSubmit } = useTemplateForm({
    open,
    selectedTemplate,
  });

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title={title}
      methods={methods}
      onSubmit={onSubmit}
      formId="create-template-form"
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
      {templateFormConfig.map((section, index) => (
        <FieldsRenderer key={index} fields={section.fields} control={methods.control} useGrid />
      ))}
    </FormDrawer>
  );
}
