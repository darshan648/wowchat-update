import { Box, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

export function ContactActivities() {
  const { t } = useTranslate('translation');

  const sentMsgFunc = (sentMsgCount = 0) => {
    const sentMsg = t('SENT_NO_MSG_TO_CONTACT');
    const countSentMsg = sentMsg.replace('{NO_OF_MSG}', sentMsgCount.toString());
    return countSentMsg;
  };

  return (
    <Box sx={{ my: 2 }}>
      {/* Date Block */}
      <Box>
        <Box
          display="flex"
          alignItems="center"
          bgcolor="#f0f0f0" // Light background color
          padding="8px"
          borderRadius="8px"
          width={120}
          sx={{ textAlign: 'center' }}
        >
          <Iconify
            width="var(--icon-size-small)"
            icon="ic:round-calendar-today" // Calendar icon
            sx={{ mr: 0.5 }} // Icon margin
          />
          <Typography variant="body2" sx={{ textAlign: 'center' }}>
            06-02-2025
          </Typography>
        </Box>
      </Box>

      {/* Message Block */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          my: 2,
          padding: '8px 10px',
          borderRadius: '4px',
          border: 'var(--base-border)',
        }}
      >
        <Iconify width="var(--icon-size-base)" icon="ic:round-message" sx={{ mr: 2 }} />
        <Box>
          <Typography>{sentMsgFunc(1)}</Typography>
          <Typography variant="body2">10:25</Typography>
        </Box>
      </Box>

      {/* Call Block */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          my: 2,
          padding: '8px 10px',
          borderRadius: '4px',
          border: 'var(--base-border)',
        }}
      >
        <Iconify width="var(--icon-size-base)" icon="ic:round-phone" sx={{ mr: 2 }} />
        <Box>
          <Typography>
            {`Denwar ${t('RESPOND_YOUR_APPOINTMENT_SCHEDULE_QUES_CALL')} 09:30 PM.`}
          </Typography>
          <Typography variant="body2">09:30</Typography>
        </Box>
      </Box>

      {/* Notes Block */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          my: 2,
          padding: '8px 10px',
          borderRadius: '4px',
          border: 'var(--base-border)',
        }}
      >
        <Iconify width="var(--icon-size-base)" icon="fluent:note-24-filled" sx={{ mr: 2 }} />
        <Box>
          <Typography>{t('NOTES_ADDED_BY')} Antony</Typography>
          <Typography variant="body2">
            {` Please accept my apologies for the inconvenience caused. It would be much appreciated if
            it's possible to reschedule to 6:00 PM, or any other day that week.`}
          </Typography>
          <Typography variant="body2">10:00 PM</Typography>
        </Box>
      </Box>

      {/* Another Date Block */}
      <Box
        display="flex"
        alignItems="center"
        bgcolor="#f0f0f0" // Light background color
        padding="8px"
        borderRadius="8px"
        width={120}
        sx={{ textAlign: 'center' }}
      >
        <Iconify
          width="var(--icon-size-small)"
          icon="ic:round-calendar-today" // Calendar icon
          sx={{ mr: 0.5 }} // Icon margin
        />
        <Typography variant="body2" sx={{ textAlign: 'center' }}>
          05-02-2025
        </Typography>
      </Box>

      {/* WhatsApp Message Block */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          my: 2,
          padding: '8px 10px',
          borderRadius: '4px',
          border: 'var(--base-border)',
        }}
      >
        <Iconify width="var(--icon-size-base)" icon="akar-icons:whatsapp-fill" sx={{ mr: 2 }} />
        <Box>
          <Typography>{t('THIS_IS_WA_MSG')}</Typography>
          <Typography variant="body2">10:00 PM</Typography>
        </Box>
      </Box>

      {/* Email Message Block */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          my: 2,
          padding: '8px 10px',
          borderRadius: '4px',
          border: 'var(--base-border)',
        }}
      >
        <Iconify width="var(--icon-size-base)" icon="mdi:email" sx={{ mr: 2 }} />
        <Box>
          <Typography>{t('THIS_IS_EMAIL')}</Typography>
          <Typography variant="body2">11:00 PM</Typography>
        </Box>
      </Box>
    </Box>
  );
}
