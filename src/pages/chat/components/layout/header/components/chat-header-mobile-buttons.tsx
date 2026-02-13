import Tooltip from '@mui/material/Tooltip';
import IconButton from '@mui/material/IconButton';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type ChatHeaderMobileButtonsProps = {
  onToggleMobileDetails?: () => void;
  menuActions: any;
  lgUp: boolean;
  t: (key: string, params?: any) => string;
};

export function ChatHeaderMobileButtons({
  onToggleMobileDetails,
  menuActions,
  lgUp,
  t,
}: ChatHeaderMobileButtonsProps) {
  return (
    <>
      {/* Mobile/Tablet View - Info Button */}
      <IconButton
        onClick={onToggleMobileDetails}
        size={lgUp ? 'medium' : 'small'}
        sx={{ display: { xs: 'inline-flex', lg: 'none' }, p: { xs: 0.5, sm: 1 } }}
      >
        <Iconify icon="eva:info-fill" sx={{ fontSize: { xs: 18, sm: 20 } }} />
      </IconButton>

      {/* Mobile/Tablet View - Menu */}
      <IconButton
        onClick={menuActions.onOpen}
        size={lgUp ? 'medium' : 'small'}
        sx={{ p: { xs: 0.5, sm: 1 } }}
      >
        <Tooltip title={t('MENU')} placement="bottom">
          <Iconify icon="eva:more-vertical-fill" sx={{ fontSize: { xs: 18, sm: 20 } }} />
        </Tooltip>
      </IconButton>
    </>
  );
}
