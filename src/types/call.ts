import type { useBoolean } from 'minimal-shared/hooks';

export type CallContextValue = {
  userAgent: any | null;
  incomingCall: {
    username: string;
    number: string;
  } | null;
  redirectTo: string | null;
  registered: boolean;
  isConnecting: boolean;
  makeCall: (number: string, isFindDetails?: boolean) => void;
  CallDailogMethod: ReturnType<typeof useBoolean>;
  CallPopupMethod: ReturnType<typeof useBoolean>;
  isMuted: boolean;
  isPause: boolean;
  acceptCall: () => void;
  reconnectSIP: () => void;
  rejectCall: () => void;
  pauseCall: () => void;
  resumeCall: () => void;
  muteCall: () => void;
  unmuteCall: () => void;
  transferCall: (number: string) => void;
  sendDTMF: (digit: string) => void;
  handleNotification: (id: string) => void;
  selectedNotificationId: string | null;
  handleResetNotificationId: () => void;
  handleResetCallDetails: () => void;
  handleCallUserDetails: (data: any) => void;
  callUserDetails: any;
  disconnectSIP: () => void;
};
