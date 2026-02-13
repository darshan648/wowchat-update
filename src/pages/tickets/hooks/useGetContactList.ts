import type { UseFormSetValue } from 'react-hook-form';

import { toast } from 'sonner';
import { useState, useEffect, useCallback } from 'react';

import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import {
  useFilterContactMutation,
  useGetContactDtlMutation,
} from 'src/pages/contacts/slice/contactsApi';
import {
  useFilterAccountMutation,
  useGetAccountDtlMutation,
} from 'src/pages/accounts/slice/accountsApi';

import { defaultFilter } from '../tickets.types';

import type { IDefaultFilter } from '../tickets.types';

interface IRecipient {
  id: string;
  name: string;
  avatarUrl?: string;
}

export interface IsetQueryParamsHandler {
  type: 'search' | 'pagination' | 'reset';
  value?: string;
}

interface IUseGetAssigneeList {
  setValue?: UseFormSetValue<any>;
  singleFieldValue?: string | undefined; // Using for [Detail] single field assignee
  rcdType?: string;
}

export const useGetContactList = ({ setValue, singleFieldValue, rcdType }: IUseGetAssigneeList) => {
  const updatedFilter = {
    ...defaultFilter,
    filters: [...defaultFilter.filters],
  };

  const [filterContact] = useFilterContactMutation();
  const [filterAccount] = useFilterAccountMutation();
  const [getContactDtl] = useGetContactDtlMutation();
  const [getAccountsDtl] = useGetAccountDtlMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  const initialPaginationVal = { fetched: 0, total: Infinity };

  const [_recordList, setRecordList] = useState<IRecipient[]>([]);
  const [modulePagination, setModulePagination] = useState(initialPaginationVal);
  const [queryParams, setQueryParams] = useState<IDefaultFilter>(updatedFilter);
  const [isFetching, setIsFetching] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [selectedRecordDtl, setSelectedRecordDtl] = useState<any>(null);
  const [open, setOpen] = useState(false);

  const openListHandler = () => setOpen(true);
  const closeListHandler = () => {
    setOpen(false);
    queryParamsHandler({ type: 'reset' });
  };

  const selectedRecordHandler = (selectedAssignee: any) => {
    setSelectedRecordDtl(selectedAssignee);
  };

  const searchValueHandler = (value: string) => setSearchValue(value);

  const resetPagination = () => {
    setModulePagination(initialPaginationVal);
  };

  const queryParamsHandler = ({ type, value }: IsetQueryParamsHandler) => {
    switch (type) {
      case 'search': {
        setQueryParams((prev) => {
          if (prev.globalSearch !== value) {
            resetPagination();
            return { ...prev, page: 1, globalSearch: value || '' };
          }
          return prev;
        });
        break;
      }
      case 'pagination':
        setQueryParams((prev) => ({ ...prev, page: prev.page + 1 }));
        break;
      case 'reset':
        setQueryParams(updatedFilter);
        break;
      default:
        break;
    }
  };

  const listScrollHandler = (event: React.UIEvent<HTMLUListElement>) => {
    const target = event.currentTarget;
    const isBottom = target.scrollTop + target.clientHeight >= target.scrollHeight - 2;

    const userHasMore = modulePagination.fetched < modulePagination.total;

    if (isBottom && !isFetching && userHasMore) {
      queryParamsHandler({ type: 'pagination' });
    }
  };

  const getProfileUrl = async (filePath: string | null) => {
    if (filePath) {
      const { data: uploadFileUrl } = await getMediaUrl({ fileName: filePath });
      return uploadFileUrl;
    }
    return '';
  };

  const getModuleListFunc = useCallback(
    async (params: IDefaultFilter) => {
      const labelText = (record: any) =>
        rcdType === 'CONTACT'
          ? `${record.firstName ?? ''} ${record.lastName ?? ''}`
          : `${record.name}`;

      try {
        setIsFetching(true);

        const promises = [];

        const getRecordList = async (list: any = []) => {
          if (list && list.length > 0) {
            const updatedList = list.map(async (record: any) => ({
              ...record,
              name: labelText(record),
              ProfileURL: await getProfileUrl(record?.ProfileURL ?? ''),
            }));

            return await Promise.all(updatedList);
          }
          return [];
        };

        if (modulePagination.fetched < modulePagination.total) {
          promises.push(
            (rcdType === 'CONTACT' ? filterContact(params) : filterAccount(params))
              .unwrap()
              .then(async (res) => {
                setModulePagination({
                  fetched: modulePagination.fetched + res.list.length,
                  total: res.total,
                });
                return { list: await getRecordList(res.list ?? []), total: res.total };
              })
          );
        } else {
          promises.push(Promise.resolve({ list: [], total: 0 }));
        }

        const [contactList] = await Promise.all(promises);

        const combinedList = [...contactList.list];

        const filterRecord = (list: any[], id: string) => {
          if (!selectedRecordDtl) return list;
          return list.filter((item) => item.id !== id);
        };

        const filteredList = filterRecord(combinedList, selectedRecordDtl?.id ?? '');

        // setRecordList((prev: any) =>
        //   params.globalSearch ? [...combinedList] : [...prev, ...filteredList]
        // );

        setRecordList((prev: any) => {
          const newList = params.globalSearch ? filteredList : [...prev, ...filteredList];
          const seen = new Set();
          return newList.filter((item) => {
            const isDup = seen.has(item.id);
            seen.add(item.id);
            return !isDup;
          });
        });
      } catch (error) {
        setIsFetching(false);
        console.error('Error fetching list:', error);
        toast.error('List Fetching Failed');
      } finally {
        setIsFetching(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [selectedRecordDtl, modulePagination]
  );

  const getRecordDetails = useCallback((recordId: string, recordType: string) => {
    const apiFuncObj = { CONTACT: getContactDtl, ACCOUNT: getAccountsDtl };

    const labelText = (record: any) =>
      rcdType === 'CONTACT'
        ? `${record.firstName ?? ''} ${record.lastName ?? ''}`
        : `${record.name}`;

    try {
      apiFuncObj[recordType as keyof typeof apiFuncObj](recordId).then(async (res: any) => {
        if (res && res?.data) {
          const contactDtl =
            rcdType === 'CONTACT' ? res?.data?.data.contact : res?.data?.data.company;
          const updatedResp = {
            ...contactDtl,
            name: labelText(contactDtl),
            ProfileURL: '',
          };

          if (res?.data?.ProfileURL) {
            updatedResp['ProfileURL'] = await getProfileUrl(res?.data?.ProfileURL);
          }

          setSelectedRecordDtl(updatedResp);
          (setValue as UseFormSetValue<any>)(
            rcdType === 'CONTACT' ? 'contactId_singleField' : 'companyId_singleField',
            updatedResp
          );
        }
      });
    } catch (error) {
      toast.error('Record Detail Fetching Failed');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const timeout = setTimeout(() => {
      queryParamsHandler({ type: 'search', value: searchValue });
    }, 500);

    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchValue]);

  useEffect(() => {
    if (open) {
      getModuleListFunc(queryParams);
    } else {
      const updatedList = selectedRecordDtl ? [selectedRecordDtl] : [];
      setRecordList(updatedList);
      resetPagination();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, queryParams, selectedRecordDtl]);

  useEffect(() => {
    if (singleFieldValue) {
      getRecordDetails(singleFieldValue, rcdType ?? '');
    } else {
      setSelectedRecordDtl(null); 
      if (setValue) 
        setValue(rcdType === 'CONTACT' ? 'contactId_singleField' : 'companyId_singleField', null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [singleFieldValue]);

  const handleResetSelectedAssignee = (assignedId: string, assignedType: string) => {
    getRecordDetails(assignedId, assignedType);
  };

  return {
    _recordList,
    searchValue,
    open,
    isFetching,
    listScrollHandler,
    searchValueHandler,
    openListHandler,
    closeListHandler,
    selectedRecordHandler,
    handleResetSelectedAssignee,
    selectedRecordDtl,
  };
};
