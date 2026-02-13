import { useTranslate } from 'src/locales';
import { useGetAssigneeList } from 'src/pages/tickets/hooks/useGetAssigneeList';
import { CustomAutocomplete } from 'src/pages/tickets/components/custom-autocomplete';

import { FormDrawer } from 'src/components/form-drawer/form-drawer';
import { FieldsRenderer } from 'src/components/field-renderer/field-renderer';

import { useDidManageForm } from '../hooks/use-did-manage-form';
import { didManageFormConfig } from '../config/did-manage-form.config';

// ----------------------------------------------------------------------

type Props = {
  open: boolean;
  onClose: () => void;
  selectedUser: any;
  getDidListFunc: () => void;
  title?: string;
};

export function DidAddEditForm({ open, onClose, selectedUser, getDidListFunc, title }: Props) {
  const { t } = useTranslate('translation');

  const assigneeListProps = useGetAssigneeList({});

  const { methods, onSubmit, didDetail } = useDidManageForm({
    open,
    onClose,
    selectedUser,
    getDidListFunc,
  });

  return (
    <FormDrawer
      open={open}
      onClose={onClose}
      title={title || t('DID_MANAGEMENT')}
      methods={methods}
      onSubmit={onSubmit}
      submitText={selectedUser ? t('UPDATE') : t('ADD')}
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
      {didManageFormConfig.map((section, index) => (
        <FieldsRenderer
          key={index}
          fields={section.fields.map((field) => {
            if (field.name === 'assignedId') {
              return {
                ...field,
                component: CustomAutocomplete,
                componentProps: {
                  ...field.componentProps,
                  ...assigneeListProps,
                  options: assigneeListProps._recordList,
                  isOptionEqualToValue: (a: any, b: any) => a.id === b.id,
                },
              };
            }
            return field;
          })}
          control={methods.control}
          useGrid
        />
      ))}
    </FormDrawer>
  );
}
