import { useCallback, useMemo } from 'react';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { getDropdownOptions } from 'src/utils/constants';

import { useTranslate } from 'src/locales';
import { useListManager, useListUiState, useListCrud } from 'src/hook/list';

import { useTableConfig } from 'src/components/table';
import { getTeamColumns } from 'src/components/table/table-columns';

import { createTeamTransform } from '../utils/transform-team-data';
import {
  useCreateTeamMutation,
  useUpdateTeamMutation,
  useFilterTeamMutation,
  useDeleteTeamMutation,
} from '../slice/teamApi';

import type { ITeamItem } from '../../../setting.types';

type formDataType = { assignUsers: string[]; teamName: string; status: string };

export function useTeamsList() {
  const { t } = useTranslate('translation');
  const router = useRouter();

  /* -------------------- API -------------------- */
  const [filterTeam, { error: fetchError }] = useFilterTeamMutation();
  const [createTeam, { isLoading: isCreatingTeam }] = useCreateTeamMutation();
  const [updateTeam, { isLoading: isUpdatingTeam }] = useUpdateTeamMutation();
  const [deleteTeam, { isLoading: isDeletingTeam }] = useDeleteTeamMutation();

  /* -------------------- COLUMNS -------------------- */
  const TABLE_HEAD = useMemo(() => {
    const columns = getTeamColumns(t);
    // Update status options dynamically
    const statusColumn = columns.find((col) => col.id === 'status');
    if (statusColumn) {
      statusColumn.options = getDropdownOptions(t).team.status;
    }
    return columns;
  }, [t]);

  const teamFields = useMemo(() => ['teamName', 'createdAt', 'updatedAt', 'status'], []);

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'TEAM',
    fields: teamFields,
    fieldMap: { teamName: 'name' },
    defaultSort: 'createdAt',
  });

  /* -------------------- FETCH FUNCTION -------------------- */
  const wrappedFetch = useCallback(
    async (params: any) => await filterTeam(params).unwrap(),
    [filterTeam]
  );

  const transformFn = useMemo(() => createTeamTransform(), []);

  /* -------------------- LIST MANAGER -------------------- */
  const listManager = useListManager<ITeamItem>({
    moduleName: 'TEAM',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<ITeamItem>();

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<formDataType>({
    createFn: async (data) => {
      const { teamName, assignUsers, status } = data;
      tableConfig.setLoader(true);
      const res = await createTeam({ name: teamName, users: assignUsers, status }).unwrap();
      if (!res.success) {
        throw new Error('TEAM_ADD_FAILED');
      }
      return res;
    },
    updateFn: async (id, data) => {
      const { teamName, assignUsers, status } = data;
      tableConfig.setLoader(true);
      return await updateTeam({ name: teamName, users: assignUsers, status, id }).unwrap();
    },
    deleteFn: async (ids) => {
      tableConfig.setLoader(true);
      await Promise.all(ids.map((id) => deleteTeam(id).unwrap()));
    },
    moduleName: 'TEAM',
    onSuccess: () => {
      listManager.refetch();
      tableConfig.setLoader(false);
      uiState.handleClose();
    },
    customErrorMap: {
      'Users already assigned to another team': 'TEAM_USERS_ALREADY_ASSIGNED',
    },
  });

  /* -------------------- HANDLERS -------------------- */
  const handleSubmitData = async (teamData: formDataType) => {
    if (uiState.selectedRecord) {
      await crud.update(uiState.selectedRecord.id!, teamData);
    } else {
      await crud.create(teamData);
    }
  };

  const handleEditTeam = (id: string) => {
    if (!id) return '';
    const href = paths.setting.teams.details(id);
    router.push(href);
    return '';
  };

  return {
    listManager,
    tableConfig,
    TABLE_HEAD,
    teamFields,
    state: {
      selectedTeam: uiState.selectedRecord,
      createTeamDialog: uiState.dialog,
      fetchError,
      isCreatingTeam,
      isUpdatingTeam,
      isDeletingTeam,
    },
    handlers: {
      handleEditTeam,
      handleSubmitData,
      handleDeleteTeam: crud.handleDeleteRecords,
      handleNewButton: uiState.handleNew,
      onDialogClose: uiState.handleClose,
    },
    mutations: {
      createTeam,
      updateTeam,
      deleteTeam,
    },
    t,
  };
}
