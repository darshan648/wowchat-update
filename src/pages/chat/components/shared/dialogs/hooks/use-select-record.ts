import { toast } from 'sonner';
import { useState, useEffect } from 'react';

import { useTranslate } from 'src/locales';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useFilterChannelMutation } from 'src/pages/channel/slice/channelApi';
import { createChannelTransform } from 'src/pages/channel/utils/transform-channel-data';
import { useFilterTeamMutation } from 'src/pages/setting/components/teams/slice/teamApi';
import { useFilterUserDetailMutation } from 'src/pages/setting/components/users/slice/userApi';
import {
  useFilterContactMutation,
  useGetContactDtlMutation,
} from 'src/pages/contacts/slice/contactsApi';
import {
  useFilterAccountMutation,
  useGetAccountDtlMutation,
} from 'src/pages/accounts/slice/accountsApi';

import { useTableConfig } from 'src/components/table';

type RecordType = '' | 'Contact' | 'Channel' | 'Account' | 'User' | 'Team';

type UseSelectRecordProps = {
  type: RecordType;
  isAccountView?: boolean;
  currentContactId?: string | null;
  isOnlyWaChannel?: boolean;
  defaultValue?: string;
  name: string;
  setValue: (name: string, value: string) => void;
  setSelectedUserAccDtl: (data: any) => void;
};

export function useSelectRecord({
  type,
  isAccountView = false,
  currentContactId = null,
  isOnlyWaChannel = false,
  defaultValue = '',
  name,
  setValue,
  setSelectedUserAccDtl,
}: UseSelectRecordProps) {
  const { t } = useTranslate('translation');

  const [openDialog, setOpenDialog] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [dropdownData, setDropdownData] = useState<any[]>([]);
  const [selectedLabel, setSelectedLabel] = useState(defaultValue || '');
  const [isDropdownLoading, setIsDropdownLoading] = useState(false);
  const [tableData, setTableData] = useState<any[]>([]);

  // API hooks
  const [filterContact, { isLoading: isContactLoading }] = useFilterContactMutation();
  const [filterChannel, { isLoading: isChannelLoading }] = useFilterChannelMutation();
  const [filterAccount, { isLoading: isAccountLoading }] = useFilterAccountMutation();
  const [filterTeam, { isLoading: isTeamLoading }] = useFilterTeamMutation();
  const [filterUserList, { isLoading: isUserLoading }] = useFilterUserDetailMutation();
  const [getMediaUrl, { isLoading: isgetMediaLoading }] = useGetMediaUrlMutation();
  const [getAccountDtl] = useGetAccountDtlMutation();
  const [getContactDtl] = useGetContactDtlMutation();

  const isLoader =
    isContactLoading ||
    isChannelLoading ||
    isAccountLoading ||
    isTeamLoading ||
    isUserLoading ||
    isgetMediaLoading;

  // Field configuration
  const fldListObj = {
    Contact: ['firstName', 'lastName', 'phone', 'email', 'country'],
    Channel: ['channelName'],
    Account: ['name', 'email', 'phone', 'crNumber', 'city', 'country'],
    User: ['firstName', 'lastName', 'email'],
    Team: ['teamName', 'createdDate', 'status'],
  };

  const orgFldNames = {
    Team: { teamName: 'name', createdDate: 'createdAt', status: 'status' },
  };

  const fields = fldListObj[type as keyof typeof fldListObj];
  if (!fields) throw new Error(`Filter Fields Not found => ${type}`);

  const tableConfig = useTableConfig({
    moduleName: type?.toUpperCase() || 'CONTACT',
    fields,
    fieldMap: type === 'Team' ? orgFldNames.Team : undefined,
    defaultSort: 'createdAt',
  });

  const getProfileUrl = async (filePath: string | null) => {
    if (filePath) {
      const { data: uploadFileUrl } = await getMediaUrl({ fileName: filePath });
      return uploadFileUrl;
    }
    return '';
  };

  const getApiFunction = () => {
    const apiFuncObj = {
      Account: filterAccount,
      Channel: filterChannel,
      Contact: filterContact,
      User: filterUserList,
      Team: filterTeam,
    };
    return apiFuncObj[type as keyof typeof apiFuncObj];
  };

  const processApiResponse = (res: any) =>
    res?.data && 'data' in res.data && res.data.data?.list
      ? res.data.data
      : res?.data && 'list' in res.data
        ? res.data
        : res?.data;

  const transformChannelData = (listData: any[]) => listData.map(createChannelTransform());

  // Fetch table data
  const fetchTableData = async () => {
    try {
      tableConfig.setLoader(true);
      const apiFunc = getApiFunction();
      if (!apiFunc) throw new Error(`Filter API not found for type: ${type}`);

      const queryParamsWithFilters =
        isAccountView && currentContactId && type === 'Contact'
          ? {
              ...tableConfig.queryParams,
              filters: [
                ...tableConfig.queryParams.filters,
                { fieldname: 'companyId', search: currentContactId },
              ],
            }
          : tableConfig.queryParams;

      const res: any = await apiFunc(queryParamsWithFilters);
      const dataRoot = processApiResponse(res);
      tableConfig.setTotalCount(dataRoot?.total || 0);
      const listData = dataRoot?.list || [];

      if (isOnlyWaChannel) {
        const filteredData =
          transformChannelData(listData).filter(
            (l: any) => l.channelType === 'WHATSAPP' || l.channelType === 'SMS'
          ) || [];
        setTableData(filteredData);
      } else if (type === 'Channel') {
        const channelData = transformChannelData(listData);
        setTableData(channelData);
      } else {
        const processedData =
          (await Promise.all(
            listData.map(async (data: any) => ({
              ...data,
              ProfileURL: data.ProfileURL ? await getProfileUrl(data.ProfileURL) : '',
            }))
          )) || [];
        setTableData(processedData);
      }

      tableConfig.setLoader(false);
    } catch (err) {
      console.error('Error filtering records:', { err, type });
      toast.error(t('RECORD_FETCHING_FAILED'));
      tableConfig.setLoader(false);
    }
  };

  // Fetch dropdown data
  const fetchDropdownData = async () => {
    if (!searchInput || searchInput.length < 2) {
      setDropdownData([]);
      return;
    }
    try {
      setIsDropdownLoading(true);
      const apiFunc = getApiFunction();
      const res: any = await apiFunc({
        ...tableConfig.queryParams,
        globalSearch: searchInput,
      });

      const listData =
        res?.data && 'data' in res.data && res.data.data?.list
          ? res.data.data.list
          : res?.data?.list || [];

      if (type === 'Channel') {
        const transformFn = createChannelTransform();
        setDropdownData(listData.map(transformFn) || []);
      } else {
        setDropdownData(listData || []);
      }
    } catch (err) {
      console.error('Dropdown fetch failed:', err);
    } finally {
      setIsDropdownLoading(false);
    }
  };

  // Fetch default record
  const fetchDefaultRecord = async () => {
    if (!defaultValue) return;

    try {
      const apiFuncObj = {
        Account: getAccountDtl,
        Channel: filterChannel,
        Contact: getContactDtl,
        User: filterUserList,
        Team: filterTeam,
      };
      const apiFunc = apiFuncObj[type as keyof typeof apiFuncObj];
      if (!apiFunc) throw new Error(`Filter API not found for type: ${type}`);

      const res: any = await apiFunc(defaultValue);
      const record = res?.data?.data?.company || res?.data?.data?.contact;
      if (record) {
        const labelVal =
          record?.name ??
          (record?.firstName || record?.lastName
            ? `${record.firstName ?? ''} ${record.lastName ?? ''}`.trim()
            : null) ??
          record?.email ??
          record?.channelName ??
          '-';
        setSelectedLabel(labelVal);
        setSelectedUserAccDtl({ label: labelVal, value: record?.id });
        setValue(name, record?.id);
      }
    } catch (err) {
      console.error('Failed to fetch default record:', err);
    }
  };

  const handleItemSelect = (item: any) => {
    const labelVal =
      item?.name ??
      (item?.firstName || item?.lastName
        ? `${item.firstName ?? ''} ${item.lastName ?? ''}`.trim()
        : null) ??
      item?.email ??
      item?.channelName ??
      '-';
    setSelectedLabel(labelVal);
    setValue(name, item?.id);
    setSelectedUserAccDtl({ label: labelVal, value: item?.id });
    setDropdownData([]);
    setSearchInput('');
  };

  const handleRecordSelect = (row: any) => {
    handleItemSelect(row);
    setOpenDialog(false);
  };

  // Effects
  useEffect(() => {
    if (openDialog) {
      fetchTableData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableConfig.queryParams, isAccountView, currentContactId, openDialog]);

  useEffect(() => {
    if (!openDialog) {
      tableConfig.setLoader(false);
    }
  }, [openDialog, tableConfig]);

  useEffect(() => {
    const debounce = setTimeout(fetchDropdownData, 400);
    return () => clearTimeout(debounce);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  useEffect(() => {
    if (!defaultValue) {
      setValue(name, '');
      setSelectedLabel('');
      return;
    }
    fetchDefaultRecord();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValue]);

  return {
    // State
    openDialog,
    searchInput,
    dropdownData,
    selectedLabel,
    isDropdownLoading,
    tableData,
    isLoader,
    tableConfig,
    t,

    // Actions
    setOpenDialog,
    setSearchInput,
    setSelectedLabel,
    setDropdownData,
    handleItemSelect,
    handleRecordSelect,
  };
}
