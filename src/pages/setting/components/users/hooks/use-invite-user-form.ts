import { z as zod } from 'zod';
import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import { _userStatus } from 'src/utils/constants';
import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';

import { useFilterUserDetailMutation } from '../slice/userApi';

// ----------------------------------------------------------------------

export const userDefaultItem = {
  email: '',
  roleId: '',
  status: _userStatus[0],
  reportTo: '',
};

const dedupeById = (users: any[]) => {
  const seen = new Map<string, any>();
  users.forEach((u) => {
    if (!seen.has(u.id)) seen.set(u.id, u);
  });
  return Array.from(seen.values());
};

interface UseInviteUserFormProps {
  open: boolean;
  onClose: () => void;
  selectedUser?: any;
  handleFormSubmit?: (data: any) => void;
  roles: any[];
}

export function useInviteUserForm({
  open,
  onClose,
  selectedUser,
  handleFormSubmit,
  roles,
}: UseInviteUserFormProps) {
  const { t } = useTranslate('translation');
  const [filterUserList] = useFilterUserDetailMutation();

  const [reportUserList, setReportUserList] = useState<any>({});
  const [pageByIndex, setPageByIndex] = useState<{ [key: number]: number }>({});
  const [hasMoreByIndex, setHasMoreByIndex] = useState<{ [key: number]: boolean }>({});
  const [loadingByIndex, setLoadingByIndex] = useState<{ [key: number]: boolean }>({});

  const fldList = [
    { name: 'email', required: true },
    { name: 'roleId', required: true },
    { name: 'status', required: true },
    { name: 'reportTo', required: false },
  ];

  const InviteUserSchema = zod.object({
    newUsers: zod.array(validationSchema(fldList, t)),
  });

  const defaultValues = {
    newUsers: [userDefaultItem],
  };

  const methods = useForm<any>({
    mode: 'all',
    resolver: zodResolver(InviteUserSchema),
    values: selectedUser
      ? {
          newUsers: [
            {
              email: selectedUser.email || '',
              roleId: selectedUser.roles?.[0]?.id || selectedUser.roleId || '',
              status: selectedUser.status || _userStatus[0],
              reportTo: selectedUser.reportTo || '',
            },
          ],
        }
      : defaultValues,
  });

  const { reset, handleSubmit } = methods;

  useEffect(() => {
    if (open) {
      reset();
      setReportUserList({});
      setPageByIndex({});
      setHasMoreByIndex({});
      setLoadingByIndex({});
    }
  }, [open, reset]);

  useEffect(() => {
    if (open && selectedUser && roles.length > 0) {
      const roleId = selectedUser.roles?.[0]?.id || selectedUser.roleId;

      if (roleId) {
        handleSelectedRole({
          name: 'newUsers[0].roleId',
          id: roleId,
          isSelectedUser: true,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, selectedUser, roles]);

  const extractIndex = (name: string): number | null => {
    const match = name?.match(/newUsers\[(\d+)\]/);
    return match ? parseInt(match[1], 10) : null;
  };

  const getParentRoles = (roleId: string, rolesList: any[]): any[] => {
    const roleMap = new Map<string, any>();
    rolesList.forEach((role) => roleMap.set(role.id, role));

    const parentRoles = [];
    let current = roleMap.get(roleId);

    while (current && current.parentId) {
      const parent = roleMap.get(current.parentId);
      if (parent) {
        parentRoles.push(parent);
        current = parent;
      } else break;
    }

    return parentRoles;
  };

  const handleSelectedRole = async ({
    name,
    id,
    isSelectedUser = false,
  }: {
    name: string;
    id: string;
    isSelectedUser: boolean;
  }) => {
    const index = extractIndex(name);
    if (index === null) return;

    const roleFilter = getParentRoles(id, roles);
    const roleArray = roleFilter.map((data: any) => data.name);

    if (roleArray.length > 0) {
      try {
        const payload = {
          page: 1,
          filters: [{ fieldname: 'roles.name', filterType: 'in', value: roleArray }],
        };
        const res = await filterUserList(payload).unwrap();
        let updatedList = res.list.filter((user: any) => user.email !== selectedUser?.email);

        if (selectedUser?.reportTo && isSelectedUser) {
          const extraUsers = Array.isArray(selectedUser.reportToUser)
            ? selectedUser.reportToUser
            : [selectedUser.reportToUser];
          updatedList = dedupeById([...extraUsers, ...updatedList]);
        }

        setReportUserList((prev: any) => ({ ...prev, [index]: updatedList }));
        setPageByIndex((prev) => ({ ...prev, [index]: 2 }));
        setHasMoreByIndex((prev) => ({ ...prev, [index]: res.list.length > 0 }));
      } catch (err) {
        console.error('Filter error:', err);
      }
    } else {
      setReportUserList((prev: any) => ({ ...prev, [index]: [] }));
    }
  };

  const fetchMoreUsers = async (index: number, roleId: string) => {
    if (loadingByIndex[index] || !hasMoreByIndex[index]) return;

    setLoadingByIndex((prev) => ({ ...prev, [index]: true }));
    const currentPage = pageByIndex[index] || 1;
    const roleFilter = getParentRoles(roleId, roles);
    const roleArray = roleFilter.map((data: any) => data.name);

    try {
      const payload = {
        page: currentPage,
        filters: [{ fieldname: 'roles.name', filterType: 'in', value: roleArray }],
      };
      const res = await filterUserList(payload).unwrap();
      const newUsers = res.list.filter((user: any) => user.email !== selectedUser?.email);

      setReportUserList((prev: any) => ({
        ...prev,
        [index]: dedupeById([...(prev[index] || []), ...newUsers]),
      }));
      setPageByIndex((prev) => ({ ...prev, [index]: currentPage + 1 }));
      setHasMoreByIndex((prev) => ({ ...prev, [index]: res.list.length > 0 }));
    } catch (err) {
      console.error('Pagination error:', err);
      setHasMoreByIndex((prev) => ({ ...prev, [index]: false }));
    } finally {
      setLoadingByIndex((prev) => ({ ...prev, [index]: false }));
    }
  };

  const handleScroll = (event: React.UIEvent<HTMLElement>, index: number, roleId: string) => {
    const target = event.currentTarget;
    const nearBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 20;
    if (nearBottom) fetchMoreUsers(index, roleId);
  };

  const onSubmit = handleSubmit(async (data) => {
    if (handleFormSubmit) handleFormSubmit({ ...data, id: selectedUser?.id ?? '' });
  });

  return {
    methods,
    onSubmit,
    reportUserList,
    handleSelectedRole,
    handleScroll,
    loadingByIndex,
  };
}
