import { useState, useEffect } from 'react';
import { useBoolean, usePopover } from 'minimal-shared/hooks';

import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useLogout } from 'src/hook/useLogout';
import { useAppSelector } from 'src/hook/hooks';
import { type RootState } from 'src/redux/store';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useCallContext } from 'src/pages/chat/channel/call/hooks/use-call-context';

import { toast } from 'src/components/snackbar';

// ----------------------------------------------------------------------

export function useAccountDrawer(onDrawerItemHandler: (id: string) => void) {
  const { t } = useTranslate('translation');
  const { reconnectSIP, registered, isConnecting } = useCallContext();

  const { loginApiData } = useAppSelector(
    (state: RootState & { auth: RootState['auth'] }) => state.auth
  );

  const { logoutHandler } = useLogout();

  const { open, onClose, onOpen } = usePopover();
  const [getMediaUrl] = useGetMediaUrlMutation();

  const [selectedContactId, setSelectedContactId] = useState<string[] | null>(null);
  const [profileImgUrl, setProfileImgUrl] = useState('');
  const changePassWordMenu = useBoolean();
  const router = useRouter();

  const handleSelectContact = (id: string) => {
    if (id === 'CHANGE_PASSWORD') {
      changePassWordMenu.onTrue();
      onClose();
      return;
    } else if (['TOGGLE_THEME', 'DIALER', 'INTERNAL_CALL'].includes(id)) {
      onDrawerItemHandler(id);
      onClose();
      return;
    }
    router.replace(id);
    onClose();
  };

  const signOutHandler = async () => {
    try {
      onClose();
      await logoutHandler();
    } catch (error) {
      console.error('Logout failed:', error);
      toast.error(t('SOMETHING_WENT_WRONG'));
    }
  };

  useEffect(() => {
    const getImgUrl = async () => {
      const filePath = loginApiData && 'ProfileURL' in loginApiData && loginApiData.ProfileURL;
      if (!filePath) return;

      const { data: uploadFileUrl } = await getMediaUrl({ fileName: filePath || '' });

      if (uploadFileUrl) {
        setProfileImgUrl(uploadFileUrl);
      }
    };

    if (loginApiData && 'ProfileURL' in loginApiData && loginApiData?.ProfileURL) {
      getImgUrl();
    }
  }, [loginApiData, getMediaUrl]);

  return {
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
  };
}
