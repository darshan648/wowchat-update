import type { IconButtonProps } from '@mui/material/IconButton';

import ChangePasswordForm from 'src/pages/auth/components/change-password/ChangePasswordForm';

import { RightDrawer } from 'src/components/right-drawer/RightDrawer';

import { AccountButton } from './account-button';
import { useAccountDrawer } from './use-account-drawer';
import { AccountDrawerContent } from './account-drawer-content';

// ----------------------------------------------------------------------

export type AccountDrawerProps = IconButtonProps & {
  data?: {
    id: string;
    label: string;
    href: string;
    icon?: React.ReactNode;
    info?: React.ReactNode;
  }[];
  onDrawerItemHandler: (id: string) => void;
};

export function AccountDrawer({
  data = [],
  sx,
  onDrawerItemHandler = () => {},
  ...other
}: AccountDrawerProps) {
  const {
    t,
    open,
    onOpen,
    onClose,
    loginApiData,
    registered,
    isConnecting,
    reconnectSIP,
    profileImgUrl,
    selectedContactId,
    changePassWordMenu,
    handleSelectContact,
    signOutHandler,
  } = useAccountDrawer(onDrawerItemHandler);

  return (
    <>
      <AccountButton
        onClick={onOpen}
        photoURL={profileImgUrl}
        displayName={
          loginApiData && 'firstName' in loginApiData && 'lastName' in loginApiData
            ? loginApiData.firstName || loginApiData?.lastName
            : ''
        }
        registered={registered}
        sx={sx}
        {...other}
      />
      <ChangePasswordForm
        open={changePassWordMenu.value}
        onCloseHandler={() => changePassWordMenu.onFalse()}
      />

      <RightDrawer open={open} onClose={onClose}>
        <AccountDrawerContent
          t={t}
          data={data}
          onClose={onClose}
          loginApiData={loginApiData}
          registered={registered}
          isConnecting={isConnecting}
          reconnectSIP={reconnectSIP}
          profileImgUrl={profileImgUrl}
          selectedContactId={selectedContactId}
          handleSelectContact={handleSelectContact}
          signOutHandler={signOutHandler}
        />
      </RightDrawer>
    </>
  );
}
