import { varAlpha } from 'minimal-shared/utils';

import {
  Box,
  Badge,
  Avatar,
  Tooltip,
  Divider,
  useTheme,
  MenuItem,
  Typography,
  IconButton,
  ListItemText,
} from '@mui/material';

import { truncateText } from 'src/pages/chat/utils/text-formatting';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { BackendUrlOption } from 'src/components/settings/drawer/backend-url-option';

import { BuyNowButton } from './buynow-button';
import { SignOutButton } from './sign-out-button';

// ----------------------------------------------------------------------

type Props = {
  loginApiData: any;
  profileImgUrl: string;
  t: (key: string) => string;
  registered: boolean;
  isConnecting: boolean;
  reconnectSIP: () => void;
  data: {
    id: string;
    label: string;
    href: string;
    icon?: React.ReactNode;
    info?: React.ReactNode;
  }[];
  selectedContactId: string[] | null;
  handleSelectContact: (id: string) => void;
  signOutHandler: () => void;
  onClose: () => void;
};

export function AccountDrawerContent({
  loginApiData,
  profileImgUrl,
  t,
  registered,
  isConnecting,
  reconnectSIP,
  data,
  selectedContactId,
  handleSelectContact,
  signOutHandler,
  onClose,
}: Props) {
  const theme = useTheme();

  const renderLine = () => (
    <Divider
      sx={{
        borderStyle: 'dashed',
        borderColor: varAlpha(theme.vars.palette.grey['500Channel'], 0.32),
      }}
    />
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%', // fill drawer
      }}
    >
      {/* Scrollable Section */}
      <Scrollbar sx={{ flex: 1, minHeight: 0 }}>
        {/* User Info Section */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 0.5,
            p: 3,
          }}
        >
          {/* Avatar */}
          <Avatar
            alt={
              loginApiData && 'firstName' in loginApiData && 'lastName' in loginApiData
                ? loginApiData.firstName || loginApiData?.lastName
                : ''
            }
            src={
              profileImgUrl ||
              (loginApiData && 'firstName' in loginApiData && loginApiData.firstName) ||
              (loginApiData && 'lastName' in loginApiData && loginApiData.lastName) ||
              ''
            }
            sx={{ width: 64, height: 64, mb: 1 }}
          />

          {/* Full Name */}
          <Tooltip
            title={
              loginApiData &&
              'firstName' in loginApiData &&
              'lastName' in loginApiData &&
              `${loginApiData.firstName} ${loginApiData.lastName}`.length > 30
                ? `${loginApiData.firstName} ${loginApiData.lastName}`
                : ''
            }
            arrow
            placement="bottom"
          >
            <Typography variant="subtitle1" noWrap fontWeight={600}>
              {loginApiData && 'firstName' in loginApiData && 'lastName' in loginApiData
                ? truncateText(`${loginApiData.firstName} ${loginApiData.lastName}`, 30)
                : ''}
            </Typography>
          </Tooltip>

          {/* Email */}
          {loginApiData?.email && (
            <Tooltip
              title={loginApiData?.email.length > 40 ? loginApiData?.email : ''}
              arrow
              placement="bottom"
            >
              <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 13 }} noWrap>
                {truncateText(loginApiData?.email, 40)}
              </Typography>
            </Tooltip>
          )}

          {/* Webphone / Status */}
          {loginApiData &&
            'tenant' in loginApiData &&
            typeof loginApiData.tenant === 'object' &&
            loginApiData.tenant !== null &&
            'name' in loginApiData.tenant &&
            (loginApiData.tenant as { name?: string }).name &&
            (loginApiData.tenant as { name?: string }).name !== 'MASTER' && (
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                  flexWrap: 'wrap',
                }}
              >
                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 13 }}>
                  {t('WEBPHONE')}:{' '}
                  {loginApiData && 'extNumber' in loginApiData ? loginApiData.extNumber : ''}
                </Typography>

                <Badge
                  sx={{
                    position: 'relative',
                    '& .MuiBadge-badge': { width: 8, height: 8 },
                  }}
                  badgeContent=""
                  variant={registered ? 'online' : 'offline'}
                />

                <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: 13 }}>
                  {!isConnecting
                    ? registered
                      ? t('CONNECTED')
                      : t('DISCONNECTED')
                    : t('CONNECTING')}
                </Typography>

                <IconButton
                  size="small"
                  sx={{ width: 20, height: 20, ml: 0.5 }}
                  onClick={reconnectSIP}
                  disabled={isConnecting}
                >
                  <Iconify icon="tdesign-refresh" sx={{ width: 16 }} />
                </IconButton>
              </Box>
            )}
        </Box>

        {/* Divider */}
        {renderLine()}

        {/* Backend URL Option */}
        <Box sx={{ px: 2, py: 1.5 }}>
          <BackendUrlOption />
        </Box>

        {/* Menu Items */}
        {data.map((contact) => {
          const isUserProfile = contact?.id === 'user-profile';
          const shouldShowUserProfile =
            isUserProfile &&
            loginApiData &&
            'tenant' in loginApiData &&
            typeof loginApiData.tenant === 'object' &&
            loginApiData.tenant !== null &&
            'name' in loginApiData.tenant &&
            (loginApiData.tenant as { name?: string }).name &&
            (loginApiData.tenant as { name?: string }).name !== 'MASTER';

          if (isUserProfile && !shouldShowUserProfile) return null;

          return (
            <MenuItem
              key={contact.label}
              sx={{
                p: 1.5,
                px: 2,
                bgcolor: selectedContactId?.includes(contact.label) ? 'action.selected' : 'inherit',
              }}
              onClick={() => handleSelectContact(contact.href)}
            >
              <ListItemText
                primary={contact.label}
                slotProps={{
                  secondary: { sx: { typography: 'caption', color: 'text.disabled' } },
                }}
              />
            </MenuItem>
          );
        })}
      </Scrollbar>

      {/* Fixed Bottom Section */}
      <Box sx={{ borderTop: (theme1) => `1px solid ${theme1.palette.divider}`, p: 2 }}>
        {/* {loginApiData &&
          'tenant' in loginApiData &&
          typeof loginApiData.tenant === 'object' &&
          loginApiData.tenant !== null &&
          'name' in loginApiData.tenant &&
          (loginApiData.tenant as { name?: string }).name &&
          (loginApiData.tenant as { name?: string }).name !== 'MASTER' && (
            <>
              <BuyNowButton handleMenuClose={() => onClose()} />
              {renderLine()}
            </>
          )} */}

        <Box sx={{ mx: 2 }}>
          <SignOutButton onClose={signOutHandler} />
        </Box>
      </Box>
    </Box>
  );
}
