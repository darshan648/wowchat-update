import { Box } from '@mui/material';

import { EmailSkeleton } from 'src/components/skelaton-loader';

import { MailDetails } from '../email-details';
import { LiveChatMessageItem } from '../../../livechat/components/live-chat-message-body';

// ----------------------------------------------------------------------

interface EmailListUIProps {
  emailListData: any[];
  participants: any;
  loginApiData: any;
  scrollContainerRef: React.RefObject<HTMLDivElement>;
  handleScrollEmail: (event: any) => void;
  isSendEmailLoading: boolean;
  // From hook
  handleFileDownload: (fileUrl: string) => Promise<void>;
}

export function EmailListUI({
  emailListData,
  participants,
  loginApiData,
  scrollContainerRef,
  handleScrollEmail,
  isSendEmailLoading,
  handleFileDownload,
}: EmailListUIProps) {
  return (
    <Box
      ref={scrollContainerRef}
      sx={{
        flex: 1,
        height: '100%',
        overflowY: 'auto',
        px: { xs: 0, sm: 3 },
        py: { xs: 1, sm: 3 },
        pb: { xs: 2, sm: 3 },
      }}
      onScroll={handleScrollEmail}
    >
      {emailListData?.map((email, index) =>
        email.messageType === 'PRIVATE' || email?.metadata?.isPrivate ? (
          <LiveChatMessageItem
            key={index}
            message={email}
            participants={participants}
            loginApiData={loginApiData}
            handleSelectedMessage={() => {}}
            showCheckBox={false}
            selectedMessages={[]}
          />
        ) : (
          <MailDetails
            key={index}
            mail={email}
            handleFileDownload={handleFileDownload}
            participants={participants}
            loginApiData={loginApiData}
          />
        )
      )}

      {isSendEmailLoading && <EmailSkeleton number={1} />}
    </Box>
  );
}
