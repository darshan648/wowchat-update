import { Select, MenuItem, ListSubheader } from '@mui/material';

// ----------------------------------------------------------------------

type ChatHeaderLifecycleSelectorProps = {
  loginApiData: any;
  stages: any[];
  selected: string;
  handleLifecycle: (e: any) => void;
  t: (key: string, params?: any) => string;
};

export function ChatHeaderLifecycleSelector({
  loginApiData,
  stages,
  selected,
  handleLifecycle,
  t,
}: ChatHeaderLifecycleSelectorProps) {
  if (!loginApiData?.lifecycleStatus) return null;

  return (
    <Select
      size="small"
      displayEmpty
      value={selected}
      onChange={(event: any) => handleLifecycle(event)}
      sx={{
        minWidth: { xs: '100%', lg: 160 },
        width: { xs: '100%', lg: 'auto' },
        height: 34,
        fontSize: '0.85rem',
        // mx: { xs: 1, lg: 0 },
        my: { xs: 2, lg: 0 },
      }}
      renderValue={(selectedId: any) => {
        if (!selectedId) return t('SELECT_LIFECYCLE_STAGE');
        const selectedStage = stages.find((s) => s.id === selectedId);
        return selectedStage
          ? `${selectedStage.emoji} ${t(selectedStage.name)}`
          : t('SELECT_LIFECYCLE_STAGE');
      }}
    >
      {Object.entries(
        stages.reduce((acc: Record<string, any[]>, option: any) => {
          const type = option.type || 'Other';
          acc[type] = acc[type] || [];
          acc[type].push(option);
          return acc;
        }, {})
      ).flatMap(([type, items]) => [
        <ListSubheader
          key={`header-${type}`}
          disableSticky
          sx={{
            fontWeight: 600,
            fontSize: 13,
            lineHeight: '32px',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          {t(type)} {t('STAGES')}
        </ListSubheader>,

        ...items.map((option: any) => (
          <MenuItem key={option.id} value={option.id} sx={{ pl: 1 }}>
            {option?.emoji} {t(option.name)}
          </MenuItem>
        )),
      ])}
    </Select>
  );
}
