import { Stack, Button } from '@mui/material';

import { useTranslate } from 'src/locales';

interface FilterActionsProps {
  onReset: () => void;
  onCancel: () => void;
  onApply: () => void;
}

export const FilterActions = ({ onReset, onCancel, onApply }: FilterActionsProps) => {
  const { t } = useTranslate('translation');

  return (
    <Stack direction="row" spacing={0.5} justifyContent="space-between" sx={{ mt: 2 }}>
      <Button size="small" onClick={onReset}>
        {t('RESET')}
      </Button>
      <Button size="small" onClick={onCancel}>
        {t('CANCEL')}
      </Button>
      <Button size="small" onClick={onApply}>
        {t('APPLY')}
      </Button>
    </Stack>
  );
};
