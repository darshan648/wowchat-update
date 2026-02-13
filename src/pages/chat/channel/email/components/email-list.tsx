import { EmailListUI } from './ui';
import { useEmailList } from '../hooks';

// ----------------------------------------------------------------------

interface EmailListProps {
  emailListData: any[];
  participants: any;
  loginApiData: any;
  scrollContainerRef: React.RefObject<HTMLDivElement>;
  handleScrollEmail: (event: any) => void;
  loading: boolean;
  isSendEmailLoading: boolean;
  getMediaUrl: any;
}

export function EmailList({
  emailListData,
  participants,
  loginApiData,
  scrollContainerRef,
  handleScrollEmail,
  loading,
  isSendEmailLoading,
  getMediaUrl,
}: EmailListProps) {
  const hookData = useEmailList({
    emailListData,
    scrollContainerRef,
    loading,
    isSendEmailLoading,
    getMediaUrl,
  });

  return (
    <EmailListUI
      {...hookData}
      emailListData={emailListData}
      participants={participants}
      loginApiData={loginApiData}
      scrollContainerRef={scrollContainerRef}
      handleScrollEmail={handleScrollEmail}
      isSendEmailLoading={isSendEmailLoading}
    />
  );
}
