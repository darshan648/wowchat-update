import type { ITeamItem } from 'src/pages/setting/setting.types';

import { useTranslate } from 'src/locales';
import { useGetAssigneeList } from 'src/pages/tickets/hooks/useGetAssigneeList';

import { FormDrawer } from 'src/components/form-drawer/form-drawer';
import { FieldsRenderer } from 'src/components/field-renderer/field-renderer';

import { useTeamForm } from '../hooks/use-team-form';
import { teamFormConfig } from '../config/team-form.config';

// ----------------------------------------------------------------------

type Props = {
  open: boolean;
  onClose: () => void;
  handleSubmitData: (newTeam: { assignUsers: string[]; teamName: string; status: string }) => void;
  selectedTeam: ITeamItem | undefined;
};

export function TeamAddEditForm({ open, onClose, handleSubmitData, selectedTeam }: Props) {
  const { t } = useTranslate('translation');

  const assigneeListProps = useGetAssigneeList({
    isTeamPage: true,
  });

  const { methods, onSubmit, onCancel } = useTeamForm({
    selectedTeam,
    handleSubmitData,
    onClose,
  });

  return (
    <FormDrawer
      open={open}
      onClose={onCancel}
      title={selectedTeam ? t('EDIT_TEAM') : t('CREATE_TEAM')}
      methods={methods}
      onSubmit={onSubmit}
      submitText={selectedTeam ? t('SAVE') : t('CREATE')}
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
      {teamFormConfig.map((section, index) => (
        <FieldsRenderer
          key={index}
          fields={section.fields.map((field: any) => ({
            ...field,
            componentProps:
              field.name === 'assignUsers'
                ? {
                    ...field.componentProps,
                    ...assigneeListProps,
                    options: assigneeListProps._recordList,
                  }
                : field.componentProps,
          }))}
          control={methods.control}
          useGrid
        />
      ))}
    </FormDrawer>
  );
}
