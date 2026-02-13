import type { NavItemDataProps } from 'src/components/nav-section';
import type { PermissionsMap, PermissionActionKey } from 'src/pages/auth/hooks/permission-utils';

export type IPermissionsState = {
  useDetails: any;
  modulePermission: any;
};

export type PermissionsContextValue = {
  // loading: boolean;
  // completed: boolean;
  // canReset: boolean;
  /********/
  // state: IPermissionsState;
  // setState: (updateValue: Partial<IPermissionsState>) => void;
  // handleSetUserDetails: (value: any) => void;
  // handleResetState: () => void;
  handleNavPremissionCheck: (list: any) => { subheader?: string; items: NavItemDataProps[] }[];
  hasPermission: (module: string | string[]) => boolean;
  hasModuleActionPermission: (
    moduleName: string | string[],
    actionType: PermissionActionKey | string
  ) => boolean;
  permissions: PermissionsMap | null;

  // setField: (name: keyof ICheckoutState, updateValue: ICheckoutState[keyof ICheckoutState]) => void;
  // /********/
  // steps: string[];
  // activeStep: number | null;
  // onChangeStep: (type: 'back' | 'next' | 'go', step?: number) => void;
  // /********/
  // onChangeItemQuantity: (itemId: string, quantity: number) => void;
  // /********/
  // onResetCart: () => void;
  // onAddToCart: (newItem: ICheckoutItem) => void;
  // onDeleteCartItem: (itemId: string) => void;
  // onApplyDiscount: (discount: number) => void;
  // onApplyShipping: (discount: number) => void;
  // onCreateBillingAddress: (address: IAddressItem) => void;
  // onTamplateSelect?: (tamplate: any) => void;
  // onContactSelect?: (contacts: any) => void;
  // onDateSelect?: (date: any) => void;
};
