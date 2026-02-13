import type { RootState } from 'src/redux/store';

import { useBoolean } from 'minimal-shared/hooks';
import { useMemo, useState, useEffect, useCallback } from 'react';

import { removeTenantIdLS } from 'src/utils/localStorageUtils';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useListCrud, useListManager, useListUiState } from 'src/hook/list';

import { toast } from 'src/components/snackbar';
import { useTableConfig } from 'src/components/table';
import { getUserColumns } from 'src/components/table/table-columns';

import { createUserTransform } from '../utils/transform-user-data';
import {
  useAddUserMutation,
  useResendMailMutation,
  useUpdateUserMutation,
  useDeleteUserMutation,
  useFilterUserDetailMutation,
  useGetUserRolesListMutation,
} from '../slice/userApi';

interface UseUserListProps {
  isSuperAdmin?: boolean;
}

export function useUserList({ isSuperAdmin = false }: UseUserListProps = {}) {
  const { t } = useTranslate('translation');
  const { loginApiData } = useAppSelector((state) => (state as RootState).auth);

  /* -------------------- API -------------------- */
  const [filterUserList, { error: fetchError }] = useFilterUserDetailMutation();
  const [addNewUser, { isLoading: isLoadingNewUser }] = useAddUserMutation();
  const [resendMail] = useResendMailMutation();
  const [updateUser] = useUpdateUserMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();
  const [deleteUser] = useDeleteUserMutation();
  const [getUserRolesList] = useGetUserRolesListMutation();

  /* -------------------- COLUMNS -------------------- */
  const TABLE_HEAD = useMemo(() => getUserColumns(t), [t]);

  const userFields = useMemo(() => ['userName', 'lastName', 'email', 'createdAt', 'status'], []);

  /* -------------------- CONFIG -------------------- */
  const tableConfig = useTableConfig({
    moduleName: 'USER',
    fields: userFields,
    fieldMap: { userName: 'firstName' },
    defaultSort: 'createdAt',
  });

  /* -------------------- LIST MANAGER -------------------- */
  // Memoize fetchFn
  const wrappedFetch = useCallback(
    async (params: any) => {
      if (!isSuperAdmin) {
        removeTenantIdLS();
      }
      return await filterUserList(params).unwrap();
    },
    [filterUserList, isSuperAdmin]
  );

  // Memoize transformFn
  const transformFn = useMemo(() => createUserTransform(getMediaUrl), [getMediaUrl]);

  const listManager = useListManager<any>({
    moduleName: 'USER',
    fetchFn: wrappedFetch,
    transformFn,
    tableConfig,
  });

  /* -------------------- UI STATE -------------------- */
  const uiState = useListUiState<any>({});

  /* -------------------- CRUD -------------------- */
  const crud = useListCrud<any>({
    moduleName: 'USER',
    deleteFn: async (ids) => {
      const res = await deleteUser({ ids }).unwrap();
      if (!res.success) throw new Error(t('USER_DELETION_FAILED'));
      return res;
    },
    onSuccess: () => {
      listManager.refetch();
      uiState.handleClose();
    },
  });

  /* -------------------- ADDITIONAL STATE -------------------- */
  const [roles, setRoles] = useState([]);

  /* -------------------- HANDLERS -------------------- */

  // Roles Fetching
  const handleRoleList = useCallback(async () => {
    try {
      const response: any = await getUserRolesList({}).unwrap();
      setRoles(response.list);
    } catch (error) {
      console.error('Failed to fetch roles', error);
    }
  }, [getUserRolesList]);

  useEffect(() => {
    if (uiState.dialog.value && roles.length === 0) {
      handleRoleList();
    }
  }, [uiState.dialog.value, roles.length, handleRoleList]);

  // Create / Update
  const handleSubmitData = async (userDetail: any) => {
    try {
      if (userDetail.id) {
        // Update Logic
        if (Object.keys(userDetail.newUsers).length > 0) {
          const { id, ...updates } = {
            email: userDetail.newUsers[0].email,
            roleId: userDetail.newUsers[0].roleId,
            status: userDetail.newUsers[0].status,
            reportTo: userDetail.newUsers[0].reportTo,
            id: userDetail.id,
          };

          await updateUser({ id, updates }).unwrap();
          toast.success(t('USER_UPDATED_SUCCESSFULLY'));
          uiState.handleClose();
          listManager.refetch();
        }
      } else {
        // Create Logic
        const updatePayload = userDetail?.newUsers.map(({ status, ...rest }: any) => rest);

        const res = await addNewUser(updatePayload).unwrap();
        const failedUsers = res.data.failed ?? [];

        if (failedUsers.length > 0) {
          let hasLimitError = false;
          const shownEmails = new Set<string>();

          for (const user of failedUsers) {
            const reason = user.reason;
            const email = user.email;

            if (reason === 'Limit exceeded for maxUsers') {
              hasLimitError = true;
            } else if (reason === 'email already exists' && email && !shownEmails.has(email)) {
              shownEmails.add(email);
              toast.info(t('DUPLICATE_EMAIL', { email }));
            } else {
              toast.info(reason);
            }
          }

          if (hasLimitError) {
            toast.error(t('MAX_USERS_LIMIT_EXCEEDED'));
          }
        } else {
          toast.success(t('USER_ADDED_SUCCESSFULLY'));
          uiState.handleClose();
          listManager.refetch();
        }
      }
    } catch (err: any) {
      if (err.data?.message === 'Limit exceeded for maxUsers') {
        toast.error(t('MAX_USERS_LIMIT_EXCEEDED'));
      } else if (userDetail.id) {
        toast.error(t('USER_UPDATION_FAILED'));
      } else {
        console.error('Error creating account:', err);
        toast.error(t('USER_CREATION_FAILED'));
      }
    }
  };

  const handleResendMail = async (id: string) => {
    if (!id) return;
    try {
      await resendMail({ id }).unwrap();
      toast.success(t('MAIL_SENDED_SUCCESSFULLY'));
    } catch (error) {
      toast.error(t('SOMETHING_WENT_WRONG'));
    }
  };

  const handleEditUser = (id: string) => {
    if (!id) return '';
    const findSelectedUser = listManager.data?.find((user: any) => user.id === id) ?? undefined;
    if (findSelectedUser) uiState.handleEdit(findSelectedUser);
    return '';
  };

  // Auto Login Logic
  const autoLoginDialog = useBoolean();
  const [autoLoginUrl, setAutoLoginUrl] = useState<string>('');

  const handleLoginAsUser = (data: any) => {
    if (
      !loginApiData ||
      typeof loginApiData !== 'object' ||
      !('token' in loginApiData) ||
      typeof (loginApiData as any).token !== 'string'
    ) {
      toast.error(t('SOMETHING_WENT_WRONG'));
      return;
    }

    const email = encodeURIComponent(data.email);
    const token = encodeURIComponent((loginApiData as any).token);
    const url = `${window.location.origin}/auth/auto-login/${email}/${token}`;
    setAutoLoginUrl(url);
    autoLoginDialog.onTrue();
  };

  return {
    listManager,
    tableConfig,
    TABLE_HEAD,
    state: {
      selectedUser: uiState.selectedRecord,
      inviteUserDialog: uiState.dialog,
      roles,
      isLoadingNewUser,
      autoLoginDialog,
      autoLoginUrl,
      loginApiData,
      fetchError,
    },
    handlers: {
      handleSubmitData,
      handleResendMail,
      handleDeleteRecords: crud.handleDeleteRecords,
      handleEditUser,
      handleLoginAsUser,
      setSelectedUser: (val: any) => {
        if (val === undefined || val === null) uiState.handleClose();
      },
    },
    t,
  };
}
