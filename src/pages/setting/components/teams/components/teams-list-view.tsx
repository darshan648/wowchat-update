import { paths } from 'src/routes/paths';

import { View500 } from 'src/pages/error/view';

import { TableCustom } from 'src/components/table';

import { useTeamsList } from '../hooks/use-teams-list';
import { TeamAddEditForm } from './team-add-edit-form';

export function TeamsListView() {
  const { listManager, tableConfig, TABLE_HEAD, teamFields, state, handlers, t } = useTeamsList();

  const editHref = (id: string): string => paths.setting.teams.details(id);

  const renderInviteUserDialog = () => (
    <TeamAddEditForm
      open={state.createTeamDialog.value}
      onClose={handlers.onDialogClose}
      handleSubmitData={handlers.handleSubmitData}
      selectedTeam={state.selectedTeam}
    />
  );

  if (state.fetchError) return <View500 />;

  return (
    <>
      <TableCustom
        columns={TABLE_HEAD}
        data={listManager.data}
        actionButton={`${t('CREATE')} ${t('TEAM')}`}
        actionButtonHandler={handlers.handleNewButton}
        {...tableConfig}
        loader={listManager.isLoading}
        editHref={editHref}
        isToolbarVisible={false}
        isCheckboxVisible={false}
        handleEditContact={handlers.handleEditTeam}
        handleDeleteRecords={handlers.handleDeleteTeam}
        sortFldList={teamFields}
        moduleName="TEAM"
      />
      {state.createTeamDialog.value && renderInviteUserDialog()}
    </>
  );
}
