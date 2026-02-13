import { NoEmailYet } from 'src/pages/chat/components/shared/empty-states';
import { EmailLoadingState } from 'src/pages/chat/components/shared/loading-states';

import { EmailList } from './email-list';

interface EmailContentProps {
  emailListData: any[];
  participants: any;
  loginApiData: any;
  scrollContainerRef: React.RefObject<HTMLDivElement>;
  handleScrollEmail: (event: React.UIEvent<HTMLDivElement>) => void;
  loading: boolean;
  isSendEmailLoading: boolean;
  getMediaUrl: any;
}

export function EmailContent({
  emailListData,
  participants,
  loginApiData,
  scrollContainerRef,
  handleScrollEmail,
  loading,
  isSendEmailLoading,
  getMediaUrl,
}: EmailContentProps) {
  // Normalize email list data (transform private notes)
  const normalizedEmailList = emailListData.map((email) => {
    // Priority 1: Private notes (system specific structure)
    if (email.isPrivate) {
      try {
        const structure = email.sendStructure ? JSON.parse(email.sendStructure) : {};

        return {
          ...email,
          ...structure,
          text: structure.text || email.metadata?.subject || email.body || '',
          messageType: 'OUTBOUND',
          contentType: 'text',
          createdAt: email.createdAt || new Date().toISOString(),
        };
      } catch (error) {
        console.error('Error parsing sendStructure:', error);
        return {
          ...email,
          text: email.metadata?.subject || email.body || '',
          contentType: 'text',
          createdAt: email.createdAt || new Date().toISOString(),
        };
      }
    }

    // Priority 2: Regular emails with metadata
    return {
      ...email,
      from: email.metadata?.from || email?.metadata?.senderEmail || email.senderEmail || '',
      to: email.metadata?.to || email.toEmails || email.receiverEmail || '',
      subject: email.metadata?.subject || email.subject || '',
      text:
        (email.content || email.metadata?.html || email.htmlContent || email.body || '').replace(
          /<[^>]*>/g,
          ''
        ) ||
        email.metadata?.subject ||
        email.subject ||
        '',
      html:
        email.metadata?.html ||
        email.htmlContent ||
        email.content ||
        email.html ||
        email.body ||
        '',
    };
  });

  // Show loading state when initially loading and no emails
  if (loading && emailListData?.length === 0) {
    return <EmailLoadingState />;
  }

  // Show empty state when no emails and not loading
  if ((!emailListData || emailListData?.length === 0) && !loading) {
    return <NoEmailYet />;
  }

  // Render email list
  return (
    <EmailList
      emailListData={normalizedEmailList}
      participants={participants}
      loginApiData={loginApiData}
      scrollContainerRef={scrollContainerRef}
      handleScrollEmail={handleScrollEmail}
      loading={loading}
      isSendEmailLoading={isSendEmailLoading}
      getMediaUrl={getMediaUrl}
    />
  );
}
