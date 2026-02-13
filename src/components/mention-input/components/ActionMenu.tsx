import type { TFunction } from 'i18next';
import type { UsePopoverReturn } from 'minimal-shared/hooks';

import { Divider, MenuItem } from '@mui/material';

import { Iconify } from 'src/components/iconify';
import { CustomPopover } from 'src/components/custom-popover';

import type { actionName } from '../types';

interface IactionMenuProps {
  t: TFunction<string, undefined>;
  menuActions: UsePopoverReturn<HTMLElement>;
  menuList: ReadonlyArray<
    | { readonly name: string; readonly label: string; readonly icon: string }
    | { readonly name: string }
  >;
  menuClickHandler?: (actionName: actionName) => void;
  selectedMenu: actionName;
}

export const ActionMenu = ({
  t,
  menuActions,
  menuList,
  menuClickHandler = () => {},
  selectedMenu,
}: IactionMenuProps) => {
  const onClickHandler = (menuItem: actionName) => {
    menuClickHandler(menuItem);
    menuActions.onClose();
  };

  return (
    <CustomPopover
      open={menuActions.open}
      anchorEl={menuActions.anchorEl}
      onClose={menuActions.onClose}
      slotProps={{ root: { sx: { zIndex: 100000 } }, arrow: { placement: 'bottom-center' } }}
      // title={t('REFINE_MSG')}
    >
      {menuList.length === 0 && <MenuItem disabled>{t('NO_OPTIONS')}</MenuItem>}

      {menuList.map((action: any) =>
        action.name === 'divider' ? (
          <Divider key="divider" sx={{ borderStyle: 'dashed' }} />
        ) : (
          <MenuItem
            key={action.name}
            onClick={() => onClickHandler(action.name)}
            selected={selectedMenu === action.name} // highlight selected item
          >
            <Iconify icon={action.icon} />
            {t(action.label)}
          </MenuItem>
        )
      )}
    </CustomPopover>
  );
};
