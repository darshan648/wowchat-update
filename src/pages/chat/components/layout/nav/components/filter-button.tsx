import { Badge, Tooltip, IconButton } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

interface FilterButtonProps {
  hasActiveFilters: boolean;
  onClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

export const FilterButton = ({ hasActiveFilters, onClick }: FilterButtonProps) => {
  const { t } = useTranslate('translation');

  return (
    <IconButton sx={{ mt: 2 }} onClick={onClick}>
      <Tooltip title={t('FILTER')} placement="bottom">
        <Badge
          sx={{ position: 'relative', top: 0, right: 0 }}
          color="error"
          variant="dot"
          overlap="circular"
          invisible={!hasActiveFilters}
        >
          <Iconify icon="mdi:filter" sx={{ color: 'text.disabled' }} width={24} />
        </Badge>
      </Tooltip>
    </IconButton>
  );
};
