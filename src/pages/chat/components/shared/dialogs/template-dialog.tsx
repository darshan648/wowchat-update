import type { IAddressItem } from 'src/types/common';

import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import { Tooltip } from '@mui/material';
import TextField from '@mui/material/TextField';
import ButtonBase from '@mui/material/ButtonBase';
import Typography from '@mui/material/Typography';
import InputAdornment from '@mui/material/InputAdornment';

import { useTranslate } from 'src/locales';
import { truncateText } from 'src/pages/chat/utils/text-formatting';

import { Label } from 'src/components/label';
import { Iconify } from 'src/components/iconify';
import { EmptyContent } from 'src/components/empty-content';
import { SearchNotFound } from 'src/components/search-not-found';
import { RightDrawer } from 'src/components/right-drawer/RightDrawer';

import { TemplateSkeleton } from '../misc/chat-skeleton';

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

export function TemplateDialog({
  list,
  open,
  action,
  onClose,
  selected,
  onSelect,
  handleScroll = () => {},
  title = 'Template',
  loading = false,
  getFilteredTamplates = () => {},
}: Props) {
  const { t } = useTranslate('translation');

  const [searchTemplate, setSearchTemplate] = useState('');

  const debouncedSearch = useDebouncedValue(searchTemplate, 500);

  const notFound = !list.length && !!searchTemplate;

  useEffect(() => {
    getFilteredTamplates(debouncedSearch);
  }, [debouncedSearch, getFilteredTamplates]);

  const handleSearchTemplate = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTemplate(event.target.value);
  }, []);

  const handleSelectTemplate = useCallback(
    (address: IAddressItem | null) => {
      onSelect(address);
      setSearchTemplate('');
      onClose();
    },
    [onClose, onSelect]
  );

  const renderList = () => (
    <Box
      sx={{
        p: 1,
        overflowY: 'auto',
        maxHeight: {
          sm: 300, // tablets
          md: 400, // small desktops
          lg: 500, // large desktops
          xl: 500, // extra large screens
        },
      }}
      onScroll={handleScroll}
    >
      {list?.length > 0 &&
        list
          .filter((template) => template?.status !== 'REJECTED')
          .map((template: any) => {
            const temName = template?.templateName ?? template?.name;
            return (
              <ButtonBase
                key={template.id}
                onClick={() => handleSelectTemplate(template)}
                disabled={template?.status === 'REJECTED'}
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
                  '&:disabled': { bgcolor: 'background.paper' },
                }}
              >
                {/* Name and Status */}
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
                  <Tooltip title={temName?.length > 35 && temName}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                      {truncateText(temName, 35)}
                    </Typography>
                  </Tooltip>
                  {template.status && (
                    <Label color={template.status === 'REJECTED' ? 'error' : 'info'}>
                      {t(template.status)}
                    </Label>
                  )}
                </Box>

                {/* Category */}
                {template?.category && template?.updatedAt && (
                  <Box
                    sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, width: '100%' }}
                  >
                    <Typography
                      variant="body2"
                      sx={{ color: 'text.secondary', fontStyle: 'italic' }}
                    >
                      {template.category}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ color: 'text.secondary', fontStyle: 'italic' }}
                    >
                      {new Date(template.updatedAt).toLocaleDateString()}
                    </Typography>
                  </Box>
                )}
              </ButtonBase>
            );
          })}

      {!loading && list?.length === 0 && (
        <EmptyContent title={t('NO_TEMPLATES_AVAILABLE')} sx={{ mb: 2 }} />
      )}

      {loading && Array.from({ length: 5 }).map((_, i) => <TemplateSkeleton key={i} />)}
    </Box>
  );

  return (
    <RightDrawer
      open={open}
      onClose={() => {
        onClose();
        setSearchTemplate('');
      }}
      title={title}
      headerActions={action}
      ariaLabelledby="template-drawer-title"
    >
      <Stack sx={{ pb: 0 }}>
        <TextField
          value={searchTemplate}
          onChange={handleSearchTemplate}
          placeholder={t('SEARCH_INPUT_PLACEHOLDER')}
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
        <SearchNotFound query={searchTemplate} sx={{ px: 3, pt: 5, pb: 10 }} />
      ) : (
        renderList()
      )}
    </RightDrawer>
  );
}
