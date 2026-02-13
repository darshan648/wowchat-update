import type { IAddressItem } from 'src/types/common';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { CircularProgress } from '@mui/material';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { SearchNotFound } from 'src/components/search-not-found';
import { RightDrawer } from 'src/components/right-drawer/RightDrawer';

// ----------------------------------------------------------------------

type Props = {
  open: boolean;
  title?: string;
  onClose: () => void;
  list: IAddressItem[];
  action?: React.ReactNode;
  selected?: (selectedId: string) => boolean;
  onSelect: (address: IAddressItem | null) => void;
  handleScroll?: (event: React.UIEvent<HTMLDivElement>) => void;
  loading?: boolean;
  getFilteredTamplates?: (query: string) => void;
};

// Custom Debounce Hook
function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export function AddressListDialog({
  list,
  open,
  action,
  onClose,
  selected,
  onSelect,
  handleScroll = () => { },
  title = 'Address book',
  loading = false,
  getFilteredTamplates = () => { },
}: Props) {
  const [searchAddress, setSearchAddress] = useState('');
  const debouncedSearch = useDebouncedValue(searchAddress, 500);
  const dataFiltered = applyFilter({ inputData: list, query: searchAddress });

  const notFound = !list.length && !!searchAddress;

  useEffect(() => {
    getFilteredTamplates(debouncedSearch);
  }, [debouncedSearch, getFilteredTamplates]);

  const handleSearchAddress = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchAddress(event.target.value);
  }, []);

  const handleSelectAddress = useCallback(
    (address: IAddressItem | null) => {
      onSelect(address);
      setSearchAddress('');
      onClose();
    },
    [onClose, onSelect]
  );

  const renderList = () => (
    <Typography sx={{ p: 1, maxHeight: 300, overflowY: 'auto' }} onScroll={handleScroll}>
      {list.map((address: any) => (
        <ButtonBase
          key={address.id}
          onClick={() => handleSelectAddress(address)}
          sx={{
            py: 1.5,
            my: 1,
            px: 2,
            gap: 1,
            width: 1,
            borderRadius: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            bgcolor: 'background.paper',
            boxShadow: 1,
            '&:hover': { bgcolor: 'action.hover' },
          }}
        >
          {/* Name and Status */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
              {address.name}
            </Typography>

            {address.status && (
              <Label color={address.status === 'REJECTED' ? 'error' : 'info'}>
                {address.status}
              </Label>
            )}
          </Box>

          {/* Category */}
          {address?.category && address?.updatedAt && (
            <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, width: '100%' }}>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                {address.category}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', fontStyle: 'italic' }}>
                {new Date(address.updatedAt).toLocaleDateString()}
              </Typography>
            </Box>
          )}
        </ButtonBase>
      ))}
      {loading && <CircularProgress size={20} sx={{ mt: 2 }} />}
    </Typography>
  );

  return (
    <RightDrawer
      open={open}
      onClose={() => {
        onClose();
        setSearchAddress('');
      }}
      title={title}
      headerActions={action}
      ariaLabelledby="address-drawer-title"
    >
      <Stack sx={{ pb: 0 }}>
        <TextField
          value={searchAddress}
          onChange={handleSearchAddress}
          placeholder="Search..."
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <Iconify icon="eva:search-fill" sx={{ color: 'text.disabled' }} />
                </InputAdornment>
              ),
            },
          }}
        />
      </Stack>

      {notFound ? (
        <SearchNotFound query={searchAddress} sx={{ px: 3, pt: 5, pb: 10 }} />
      ) : (
        renderList()
      )}
    </RightDrawer>
  );
}

// ----------------------------------------------------------------------

type ApplyFilterProps = {
  query: string;
  inputData: IAddressItem[];
};

function applyFilter({ inputData, query }: ApplyFilterProps) {
  if (!query) {
    return inputData;
  }

  return inputData.filter(({ name, company, fullAddress, phoneNumber }) =>
    [name, company, fullAddress, phoneNumber].some((field) =>
      field?.toLowerCase().includes(query.toLowerCase())
    )
  );
}
