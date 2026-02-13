import type { TableHeadCellProps } from 'src/components/table';
import type { IContact, IQueryParamsState } from 'src/pages/contacts/contacts.types';

import { useRef, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';
import { Chip, Alert, Typography } from '@mui/material';

import { paths } from 'src/routes/paths';

import { modifiedTypes } from 'src/utils/constants';

import { useTranslate } from 'src/locales';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useFilterContactMutation } from 'src/pages/contacts/slice/contactsApi';

import { toast } from 'src/components/snackbar';
import { TableCustom, useTableConfig } from 'src/components/table';

import { useCampaignContext } from '../hooks';

// ----------------------------------------------------------------------

type QueryParams = {
  orderBy: string;
  page: number;
  rowsPerPage: number;
  globalSearch: string;
  fieldSearch: Record<string, string>;
  order: string;
  advanceFilter?: any;
};

export function SelectAudience() {
  const { onChangeStep, state: checkoutState, onContactSelect, setField } = useCampaignContext();

  const lastRequestRef = useRef<any>(null);
  const { t } = useTranslate('translation');
  const theme = useTheme();

  const editHref = (id: string): string => paths.contact.details(id);

  const [getMediaUrl] = useGetMediaUrlMutation();
  const [filterContact] = useFilterContactMutation();

  const [_contactList, setContactList] = useState<IContact[]>([]);
  const [selectedContacts, setSelectedContacts] = useState(checkoutState?.selectedContacts || []);
  const [selectAllFilter, setSelectAllFilter] = useState(
    checkoutState?.selectAllFilter ?? {
      active: false,
      filterType: 'all',
      ids: [],
    }
  );

  const contactFields = ['firstName', 'lastName', 'phone', 'email', 'city', 'country', 'labels'];

  const tableConfig = useTableConfig({
    moduleName: 'CONTACT',
    fields: contactFields,
    fieldMap: { labels: 'labels.labelName' },
    customTransform: (filters, newParams) => {
      const optionKeyValues: Record<string, string> = {
        contains: 'contains',
        'does not contain': 'notContains',
        equals: 'equal',
        'does not equal': 'not',
        'starts with': 'startsWith',
        'ends with': 'endsWith',
        'is empty': 'isNull',
        'is not empty': 'isNotNull',
      };

      const advanceFilterFields: Record<string, string> = {
        'First Name': 'firstName',
        'Last Name': 'lastName',
        Phone: 'phone',
        Email: 'email',
        Country: 'country',
        'Label name': 'labels.labelName',
        City: 'city',
      };

      // Include advanced filters
      const isFieldWithOutValue = ['is empty', 'is not empty'];
      const advanceFilters =
        (newParams as any).advanceFilter?.map((filter: any) => ({
          fieldname: advanceFilterFields[filter.column as string],
          value: isFieldWithOutValue.includes(filter.operator) ? '' : filter.value,
          filterType: optionKeyValues[filter.operator as string],
        })) ?? [];

      const allFilters = [...filters, ...advanceFilters];

      // LINE campaign filters
      if (
        checkoutState?.campaignform?.campaignType &&
        checkoutState?.campaignform?.campaignType === 'LINE'
      ) {
        allFilters.push(
          {
            fieldname: 'Conversation.channel.id',
            filterType: 'equal',
            value: checkoutState?.campaignform?.channel || '',
          },
          {
            fieldname: 'Conversation.channel.channelType',
            filterType: 'equal',
            value: 'LINE',
          }
        );
      }

      // WhatsApp phone filter
      if (
        checkoutState?.campaignform?.campaignType &&
        checkoutState?.campaignform?.campaignType === 'WHATSAPP'
      ) {
        const hasPhoneFilter = allFilters.some(
          (f) => f.fieldname === 'phone' && f.filterType === 'isNotNull'
        );
        if (!hasPhoneFilter) {
          allFilters.push({
            fieldname: 'phone',
            filterType: 'isNotNull',
            value: '',
          });
        }
      }

      return allFilters;
    },
  });

  const TABLE_HEAD: TableHeadCellProps[] = [
    {
      id: 'firstName',
      label: t('FIRST_NAME'),
      width: 200,
      isDisable: true,
      type: modifiedTypes.text,
      filterable: true,
    },
    {
      id: 'lastName',
      label: t('LAST_NAME'),
      width: 200,
      type: modifiedTypes.text,
      filterable: true,
    },
    { id: 'phone', label: t('PHONE_NUM'), width: 200, type: modifiedTypes.text, filterable: true },
    { id: 'city', label: t('CITY'), width: 200, type: modifiedTypes.text, filterable: true },
    { id: 'country', label: t('COUNTRY'), width: 200, type: modifiedTypes.text, filterable: true },
    { id: 'email', label: t('EMAIL'), width: 200, type: modifiedTypes.text, filterable: true },
    { id: 'labels', label: t('LABELS'), width: 200, filterable: true },
  ];

  const getProfileUrl = async (filePath: string | null) => {
    if (filePath) {
      const { data: uploadFileUrl } = await getMediaUrl({ fileName: filePath });
      return uploadFileUrl || '';
    }
    return '';
  };

  const setResponseFunc = async (res: { list: IContact[]; total: number }) => {
    const updatedList = await Promise.all(
      res.list.map(async (item) => ({
        ...item,
        phone: item.phone && !item.phone.includes('+') ? `+${item.phone}` : (item.phone ?? ''),
        ProfileURL: await getProfileUrl(item.ProfileURL),
      }))
    );

    setContactList(updatedList);
    tableConfig.setTotalCount(res.total);
    tableConfig.setLoader(false);
  };

  const getContactsListFunc = useCallback(
    (params: IQueryParamsState) => {
      // Abort previous request
      if (lastRequestRef.current) {
        lastRequestRef.current.abort();
      }

      // New request
      const req = filterContact(params);
      lastRequestRef.current = req;

      req
        .unwrap()
        .then((res: any) => {
          setResponseFunc(res);
          tableConfig.setLoader(false);
        })
        .catch((err: any) => {
          if (err?.name !== 'AbortError') {
            tableConfig.setLoader(false);
          }
        });
    },
    [filterContact, tableConfig]
  ); // tableConfig deps needed

  useEffect(() => {
    getContactsListFunc(tableConfig.queryParams);
    setField('currentTableFilter', tableConfig.queryParams);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableConfig.queryParams]);

  const handleRowSelection = (rows: any, filter?: any) => {
    setSelectedContacts(rows);
    setSelectAllFilter(filter);
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="body2" color="text.secondary">
            {t('SELECT_AUDIENCE_DESCRIPTION')}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {selectAllFilter.active && (
            <Chip label={t('ALL_CONTACTS_SELECTED')} color="primary" variant="filled" />
          )}
          <Chip
            label={`${selectedContacts.length} ${t('CONTACTS_SELECTED')}`}
            color="primary"
            variant={selectedContacts.length > 0 ? 'filled' : 'outlined'}
          />
        </Box>
      </Box>

      {selectAllFilter.active && (
        <Alert severity="info" sx={{ mb: 2, borderRadius: 2 }}>
          {t('ALL_CONTACTS_IN_DATABASE')}
        </Alert>
      )}

      <TableCustom
        {...tableConfig}
        columns={TABLE_HEAD}
        data={_contactList}
        actionButton={t('NEW_CONTACT')}
        editHref={editHref}
        isCampaining
        isShowCreateBtn={false}
        moduleName="CONTACT"
        isSelectAudience
        getSelectedRows={handleRowSelection}
        isAdvanceFilter
        advanceFilterFields={[
          'First Name',
          'Last Name',
          'Phone',
          'Email',
          'Country',
          'City',
          'Label name',
        ]}
      />

      <Box
        sx={{
          display: 'flex',
          gap: 2,
          justifyContent: 'flex-end',
          mt: 6,
          pt: 3,
          borderTop: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Button
          variant="outlined"
          color="inherit"
          onClick={() => onChangeStep('back')}
          sx={{ borderRadius: 2, px: 4 }}
        >
          {t('BACK')}
        </Button>
        <Button
          variant="contained"
          onClick={() => {
            if (selectAllFilter.active === false && selectAllFilter.ids.length === 0) {
              toast.error(t('PLEASE_SELECT_AUDIENCE'));
              return;
            }
            onChangeStep('next');
            if (onContactSelect) onContactSelect(selectedContacts);
            setField('selectAllFilter', selectAllFilter);
          }}
          disabled={!selectAllFilter.active && selectedContacts.length === 0}
          sx={{
            borderRadius: 2,
            px: 4,
            background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          }}
        >
          {t('CONTINUE')}
        </Button>
      </Box>
    </Box>
  );
}
