import { useEffect, useCallback } from 'react';

import { removeTenantIdLS } from 'src/utils/localStorageUtils';

import { useAppDispatch } from 'src/hook/hooks';
import { setChatStateInitial } from 'src/pages/chat/slice/chatSlice';
import { resetSettingState } from 'src/pages/setting/slice/settingSlice';
import { setChannelStateInitial } from 'src/pages/channel/slice/channelSlice';
import { useCallContext } from 'src/pages/chat/channel/call/hooks/use-call-context';

import { signOut } from 'src/auth/context/jwt';
import { useAuthContext } from 'src/auth/hooks';

import { setAuthStateInitial } from '../../../slice/authSlice';

interface LogoutApiResponse {
  success?: boolean;
  message?: string;
}

/**
 * Custom hook to handle logout and state cleanup
 * @param logoutApiResp - API response from logout mutation
 */
export function useLogoutHandler(logoutApiResp: LogoutApiResponse | undefined) {
  const dispatch = useAppDispatch();
  const { handleResetCallDetails } = useCallContext();
  const { checkUserSession } = useAuthContext();

  /**
   * Clear all application state and reset session
   * Memoized to prevent unnecessary re-creation
   */
  const clearState = useCallback(async () => {
    await signOut(); // Reset Session
    dispatch(setAuthStateInitial());
    dispatch(setChatStateInitial());
    dispatch(setChannelStateInitial());
    dispatch(resetSettingState());
    handleResetCallDetails();
    removeTenantIdLS();

    if (checkUserSession) {
      await checkUserSession();
    }
  }, [dispatch, handleResetCallDetails, checkUserSession]);

  // Trigger state cleanup when logout is successful
  useEffect(() => {
    if (logoutApiResp?.success && logoutApiResp.message === 'Logged out successfully') {
      clearState();
    }
  }, [logoutApiResp, clearState]);

  return { clearState };
}
