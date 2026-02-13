import { useTranslate } from 'src/locales';
import { AuthLoader } from 'src/pages/auth/shared';

import { FormDrawer } from 'src/components/form-drawer/form-drawer';
import { FieldsRenderer } from 'src/components/field-renderer/field-renderer';

import { InviteUserForm } from './invite-user-form';
import { useInviteUserForm } from '../hooks/use-invite-user-form';
import { inviteUserFormConfig } from '../config/invite-user-form.config';

// ----------------------------------------------------------------------

type Props = {
  open: boolean;
  onClose: () => void;
  handleFormSubmit?: (data: any) => void;
  selectedUser: any;
  setSelectedUser: any;
  isLoadingNewUser: boolean;
  roles: any;
  title?: string;
};

export function InviteUserAddEditForm({
  open,
  onClose,
  handleFormSubmit,
  selectedUser,
  setSelectedUser,
  isLoadingNewUser,
  roles,
  title,
}: Props) {
  const { t } = useTranslate('translation');

  const { methods, onSubmit, reportUserList, handleSelectedRole, handleScroll, loadingByIndex } =
    useInviteUserForm({
      open,
      onClose,
      selectedUser,
      handleFormSubmit,
      roles,
    });

  const onCloseHandler = () => {
    onClose();
    setSelectedUser(null);
  };

  return (
    <FormDrawer
      open={open}
      onClose={!isLoadingNewUser ? onCloseHandler : () => {}}
      title={title || t('INVITE_USER')}
      methods={methods}
      onSubmit={onSubmit}
      submitText={selectedUser?.id ? t('SAVE') : t('ADD')}
      isLoading={isLoadingNewUser}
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
      {inviteUserFormConfig.map((section, index) => (
        <FieldsRenderer
          key={index}
          fields={section.fields.map((field) => {
            if (field.name === 'newUsers') {
              return {
                ...field,
                component: InviteUserForm,
                componentProps: {
                  selectedUser,
                  roles,
                  handleSelectedRole,
                  reportUserList,
                  handleScroll,
                  loadingByIndex,
                },
              };
            }
            return field;
          })}
          control={methods.control}
          useGrid
        />
      ))}
      {isLoadingNewUser && <AuthLoader isRadius={false} />}
    </FormDrawer>
  );
}
