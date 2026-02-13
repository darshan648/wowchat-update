import type { IconifyIcon } from '@iconify/react';
import type { ReactNode, ReactElement, JSXElementConstructor } from 'react';

import { Icon } from '@iconify/react';

import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import { Box, Link, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';

import { SimpleLayout } from 'src/layouts/simple';

export function PolicyView() {
  const renderListItem = (
    icon: string | IconifyIcon,
    text:
      | string
      | number
      | boolean
      | ReactElement<any, string | JSXElementConstructor<any>>
      | Iterable<ReactNode>
      | null
      | undefined
  ) => (
    <ListItem>
      <ListItemIcon>
        <Icon icon={icon} width={20} height={20} />
      </ListItemIcon>
      <ListItemText primary={text} />
    </ListItem>
  );

  return (
    <SimpleLayout>
      <Container maxWidth={false} sx={{ width: '50%', py: 4, margin: '0 auto' }}>
        <Typography variant="h4" gutterBottom>
          Communication Policy
        </Typography>

        <Typography paragraph>
          This Communication Policy outlines how we handle and process user communications across
          multiple platforms, including WhatsApp Business (via Meta API), WebRTC-based calling,
          email (Gmail, Outlook, and others), and our live chat feature. We are committed to
          protecting your privacy and ensuring a secure and transparent experience for all users.
        </Typography>

        <Box my={4}>
          <Typography variant="h5" gutterBottom>
            1. WhatsApp Business Messaging
          </Typography>
          <Typography paragraph>
            We utilize WhatsApp Business through Meta’s official API to send and receive messages.
          </Typography>
          <List>
            {renderListItem(
              'mdi:message-text-outline',
              'Send updates, confirmations, or promotional messages.'
            )}
            {renderListItem('mdi:headset', 'Receive and respond to customer queries in real-time.')}
            {renderListItem(
              'mdi:check-decagram',
              'Track message delivery status to ensure reliability.'
            )}
          </List>
          <Typography variant="subtitle1">Your Responsibilities:</Typography>
          <List>
            {renderListItem(
              'mdi:alert-circle-outline',
              'Do not send abusive, fraudulent, or unsolicited content.'
            )}
            {renderListItem('mdi:lock-outline', 'Do not share sensitive personal information.')}
          </List>
          <Typography variant="subtitle1">Our Commitment:</Typography>
          <List>
            {renderListItem('mdi:shield-lock-outline', 'End-to-end encrypted messages.')}
            {renderListItem(
              'mdi:account-lock-outline',
              'No sharing of contact details or messages outside permitted boundaries.'
            )}
          </List>
        </Box>

        <Box my={4}>
          <Typography variant="h5" gutterBottom>
            2. WebRTC Voice & Video Calling
          </Typography>
          <Typography paragraph>
            We support real-time WebRTC-based voice and video calling for both incoming and outgoing
            communication.
          </Typography>
          <Typography variant="subtitle1">Features:</Typography>
          <List>
            {renderListItem('mdi:video-outline', 'Secure peer-to-peer media streams.')}
            {renderListItem('mdi:bell-ring-outline', 'Call notifications and controls.')}
            {renderListItem(
              'mdi:microphone-settings',
              'Mute, pause, resume, and end-call functionality.'
            )}
          </List>
          <Typography variant="subtitle1">Your Responsibilities:</Typography>
          <List>
            {renderListItem(
              'mdi:account-check-outline',
              'Use the call feature respectfully and lawfully.'
            )}
            {renderListItem(
              'mdi:record-circle-outline',
              'Do not record or distribute calls without consent.'
            )}
          </List>
          <Typography variant="subtitle1">Our Commitment:</Typography>
          <List>
            {renderListItem(
              'mdi:folder-lock-outline',
              'No call content is stored unless explicitly stated.'
            )}
            {renderListItem('mdi:lock-alert-outline', 'All call data is encrypted during transit.')}
          </List>
        </Box>

        <Box my={4}>
          <Typography variant="h5" gutterBottom>
            3. Email Communication (Gmail, Outlook & Others)
          </Typography>
          <Typography paragraph>
            Our system allows sending and receiving emails integrated with major email providers.
          </Typography>
          <Typography variant="subtitle1">Features:</Typography>
          <List>
            {renderListItem('mdi:email-outline', 'Transactional and custom email support.')}
            {renderListItem('mdi:inbox-multiple-outline', 'Multi-provider inbox syncing.')}
            {renderListItem('mdi:file-document-outline', 'Attachments and HTML email support.')}
          </List>
          <Typography variant="subtitle1">Your Responsibilities:</Typography>
          <List>
            {renderListItem('mdi:email-alert-outline', 'Avoid spam and phishing content.')}
            {renderListItem('mdi:scale-balance', 'Respect copyright and content guidelines.')}
          </List>
          <Typography variant="subtitle1">Our Commitment:</Typography>
          <List>
            {renderListItem('mdi:key-outline', 'Secure OAuth and IMAP/SMTP connections.')}
            {renderListItem(
              'mdi:account-cancel-outline',
              'We never share or misuse your email or contacts.'
            )}
          </List>
        </Box>

        <Box my={4}>
          <Typography variant="h5" gutterBottom>
            4. Live Chat Support
          </Typography>
          <Typography paragraph>
            Our live chat flow allows real-time conversations with customer support or internal team
            members.
          </Typography>
          <Typography variant="subtitle1">Features:</Typography>
          <List>
            {renderListItem('mdi:history', 'Chat history with timestamps.')}
            {renderListItem('mdi:robot-outline', 'Automated/manual workflows.')}
            {renderListItem('mdi:eye-outline', 'Typing indicators and read receipts.')}
          </List>
          <Typography variant="subtitle1">Your Responsibilities:</Typography>
          <List>
            {renderListItem('mdi:account-voice', 'Use respectful and lawful language.')}
            {renderListItem('mdi:account-tie', 'Maintain professionalism in chats.')}
          </List>
          <Typography variant="subtitle1">Our Commitment:</Typography>
          <List>
            {renderListItem(
              'mdi:clipboard-check-outline',
              'Conversations are logged for support quality.'
            )}
            {renderListItem(
              'mdi:shield-outline',
              'We do not use chat data for marketing or profiling.'
            )}
          </List>
        </Box>

        <Box my={4}>
          <Typography variant="h5" gutterBottom>
            General Compliance
          </Typography>
          <List>
            {renderListItem(
              'mdi:check-decagram',
              'Compliance with GDPR, CAN-SPAM, and local laws.'
            )}
            {renderListItem(
              'mdi:close-circle-outline',
              'No communication data used for advertising without consent.'
            )}
            {renderListItem(
              'mdi:account-switch-outline',
              'Users may opt out of channels via preferences.'
            )}
          </List>
        </Box>

        <Box my={4}>
          <Typography variant="h5" gutterBottom>
            Questions or Concerns?
          </Typography>
          <Typography paragraph>
            If you have any questions about this policy, feel free to contact our support team:
          </Typography>
          <List>
            <ListItem>
              <ListItemIcon>
                <Icon icon="mdi:email-edit-outline" width={20} height={20} />
              </ListItemIcon>
              <ListItemText>
                Email: <Link href="mailto:support@wowchat.com">support@wowchat.com</Link>
              </ListItemText>
            </ListItem>
            {renderListItem('mdi:phone-outline', 'Phone: 920031599')}
          </List>
        </Box>
      </Container>
    </SimpleLayout>
  );
}
