import { useRef, useState } from 'react';
import { useBoolean } from 'minimal-shared/hooks';

import Stack from '@mui/material/Stack';
import LinearProgress from '@mui/material/LinearProgress';
import { Box, Avatar, Tooltip, Typography, IconButton } from '@mui/material';

import { convertUTCToLocal } from 'src/utils/format-time';

import { getDisplayName } from 'src/pages/chat/utils/get-nav-item';
import { truncateText } from 'src/pages/chat/utils/text-formatting';
import { useGetCallDetailsMutation } from 'src/pages/chat/slice/chatApi';

import { Iconify } from 'src/components/iconify';

import { CallDetailsDialog } from './call-details-dialog';

// ----------------------------------------------------------------------

type Props = {
  loading: boolean;
  messages: any[];
  participants: any;
  handleCallScroll: (event: any) => void;
};

const callIcon = [
  {
    name: 'solar:arrow-left-down-linear',
    color: '#2B8DEA',
    type: 'Incoming',
  },
  {
    name: 'solar:arrow-right-up-linear',
    color: 'success.main',
    type: 'Outgoing',
  },
  {
    name: 'mage:phone-missed-call-fill',
    color: 'info.main',
    type: 'Internal',
  },
  {
    name: 'wpf-call-transfer',
    type: 'Transit',
    color: '#4CAF50',
  },
  {
    name: 'subway:call-4',
  },
];
export function CallList({ messages = [], participants, loading, handleCallScroll }: Props) {
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const [selectedCallDetails, setSelectedCallDetails] = useState(null);

  const callMenu = useBoolean();

  const [getCallDetails] = useGetCallDetailsMutation();

  if (loading) {
    return (
      <Stack sx={{ flex: '1 1 auto', position: 'relative' }}>
        <LinearProgress
          color="inherit"
          sx={{
            top: 0,
            left: 0,
            width: 1,
            height: 2,
            borderRadius: 0,
            position: 'absolute',
          }}
        />
      </Stack>
    );
  }

  if (!messages) return null;

  const handleCallDetails = async (selectedCall: any) => {
    const payload = {
      id: selectedCall.id,
    };
    const data = await getCallDetails(payload).unwrap();

    setSelectedCallDetails(data);
    callMenu.onTrue();
  };

  return (
    <>
      <Box
        ref={scrollContainerRef as React.MutableRefObject<HTMLUListElement | null>}
        onScroll={handleCallScroll}
        sx={{
          flex: 1,
          height: '100%',
          overflowY: 'auto',
          px: { xs: 0, sm: 3 },
          py: { xs: 1, sm: 3 },
          pb: { xs: 2, sm: 3 },
        }}
      >
        {messages?.map((call: any, index: number) => (
          <Box
            key={index}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              padding:
                'var(--spacing-15, 12px) var(--spacing-2, 16px) var(--spacing-15, 12px) var(--spacing-15, 12px);',
              borderBottom: 'dashed 1px rgba(var(--palette-grey-500Channel) / 0.32)',
            }}
          >
            <Box sx={{ display: 'flex' }}>
              <Box>
                <Avatar
                  alt={call?.contact?.firstName || call?.contact?.phone}
                  src={
                    participants?.contact?.ProfileURL ||
                    call?.contact?.firstName ||
                    call?.contact?.phone
                  }
                  sx={{ width: 50, height: 50, mr: 1 }}
                />
              </Box>
              <Box sx={{ ml: 1 }}>
                <Tooltip
                  title={
                    (call?.contact?.firstName?.length > 30 && call?.contact?.firstName) ||
                    (call?.contact?.phone?.length > 30 && call?.contact?.phone)
                  }
                >
                  <Typography variant="h6">
                    {truncateText(
                      getDisplayName(
                        participants?.channel,
                        call?.contact,
                        participants,
                        () => 'CHANNEL'
                      ),
                      50
                    )}
                  </Typography>
                </Tooltip>
                <Tooltip title={call?.contact?.phone?.length > 20 && call?.contact?.phone}>
                  <Typography variant="body2" sx={{ color: 'text.disabled' }}>
                    {(() => {
                      const formattedDate = convertUTCToLocal(call?.createdAt);
                      return (
                        <>
                          {truncateText(call?.contact?.phone, 20)} | {formattedDate?.date}{' '}
                          {formattedDate?.time} | Duration: {call?.duration}
                        </>
                      );
                    })()}
                  </Typography>
                </Tooltip>
              </Box>
            </Box>
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              {/* <IconButton sx={{ mx: 0.5 }} onClick={() => makeCall('102')}>
              <Iconify width={24} icon="solar:phone-bold" />
            </IconButton> */}
              {callIcon
                .filter((icon) => icon.type === call?.direction)
                .map((filteredIcon, idx) => (
                  <Iconify
                    key={idx}
                    width={20}
                    icon={filteredIcon.name}
                    color={filteredIcon.color}
                    sx={{ color: filteredIcon.color }}
                  />
                ))}

              <IconButton sx={{ mx: 1 }} onClick={() => handleCallDetails(call)}>
                <Iconify icon="bx-detail" />
              </IconButton>
            </Box>
          </Box>
        ))}
      </Box>

      <CallDetailsDialog
        open={callMenu.value}
        onClose={callMenu.onFalse}
        selectedCallDetails={selectedCallDetails}
        // selectedUser={[]}
        // handleSubmitData={handleSubmitData}
      />
    </>
  );
}
