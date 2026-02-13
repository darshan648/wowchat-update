import { paths } from 'src/routes/paths';

import { TableCustom } from 'src/components/table';

import AutoLoginDialog from './copy-link-dialog';
import { useUserList } from '../hooks/use-user-list';
import { InviteUserAddEditForm } from './invite-user-add-edit-form';

// ----------------------------------------------------------------------

export function UsersListView({ isSuperAdmin = false }: { isSuperAdmin?: boolean }) {
  const { listManager, tableConfig, TABLE_HEAD, state, handlers, t } = useUserList({
    isSuperAdmin,
  });

  const editHref = (id: string): string => paths.setting.user.details(id);

  const tenantUserEditHref = (tenantId: string, userId: string): string =>
    paths.tenant.userDetails(tenantId, userId);

  const autoLoginDailoag = () => (
    <AutoLoginDialog
      open={state.autoLoginDialog.value}
      onClose={state.autoLoginDialog.onFalse}
      autologinLink={state.autoLoginUrl}
    />
  );

  const renderInviteUserDialog = () => (
    <InviteUserAddEditForm
      open={state.inviteUserDialog.value}
      onClose={state.inviteUserDialog.onFalse}
      selectedUser={state.selectedUser}
      title={state.selectedUser ? t('EDIT_USER') : t('INVITE_USER')}
      handleFormSubmit={handlers.handleSubmitData}
      setSelectedUser={handlers.setSelectedUser}
      isLoadingNewUser={state.isLoadingNewUser}
      roles={state.roles}
    />
  );

  return (
    <>
      <TableCustom
        columns={TABLE_HEAD}
        data={listManager.data}
        actionButton={t('INVITE_USER')}
        actionButtonHandler={state.inviteUserDialog.onTrue}
        {...tableConfig}
        handleResendMail={(id: string) => {
          handlers.handleResendMail(id);
          return '';
        }}
        isSelectRowPremission={false}
        selectRowPremission={false}
        handleDeleteRecords={handlers.handleDeleteRecords}
        handleLoginAsUser={handlers.handleLoginAsUser}
        editHref={editHref}
        tenantUserDetailsHref={tenantUserEditHref}
        handleEditContact={(id: string) => {
          handlers.handleEditUser(id);
          return '';
        }}
        moduleName="USER"
        userRole={
          'role' in (state.loginApiData ?? {}) ? (state.loginApiData as any).role : undefined
        }
        isSuperAdmin={isSuperAdmin}
      />

      {renderInviteUserDialog()}

      {autoLoginDailoag()}
    </>
  );
}
