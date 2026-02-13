import React, { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Card, Chip, Stack, Divider, Tooltip, Skeleton, Typography } from '@mui/material';

import validationSchema from 'src/utils/validationSchema';

import { truncateText } from 'src/pages/chat/utils/text-formatting';

import { FormImgUploadField } from 'src/components/singlefieldedit/form-image-upload-field';
import {
  ActionIconButtons,
  useClipboardToast,
  CopyableContactRow,
} from 'src/components/details-page';

import { formatDate } from './utils/formatDate';

type CommonUser = {
  email?: string;
  phone?: string;
  ProfileURL?: string | null;
  createdAt?: string;
};

type Props<TUser extends CommonUser> = {
  t: (key: string) => string;
  isLoading: boolean;
  isEdit: boolean;
  user: TUser | null;

  onSubmit: (data: Record<string, unknown>) => Promise<boolean>;
  onCallClick: () => void;

  /* 🔹 Configurable behavior */
  chipLabel: string;
  renderName: (user: TUser) => React.ReactNode;
  renderExtraSection?: (user: TUser) => React.ReactNode;
};

export function ProfileCard<TUser extends CommonUser>({
  t,
  isLoading,
  isEdit,
  user,
  onSubmit,
  onCallClick,
  chipLabel,
  renderName,
  renderExtraSection,
}: Props<TUser>) {
  const { copy } = useClipboardToast(t);

  const renderTruncatedTitle = (displayText: string = '', maxLength: number = 10) => {
    if (displayText.length > maxLength) {
      return (
        <Tooltip title={displayText}>
          <Typography component="span" sx={{ fontSize: 'inherit', fontWeight: 'inherit' }}>
            {truncateText(displayText, maxLength)}
          </Typography>
        </Tooltip>
      );
    }
    return displayText;
  };

  const actions = useMemo(
    () => [
      {
        key: 'phone',
        label: t('CALL'),
        icon: 'mdi:phone',
        visible: !!user?.phone,
        onClick: onCallClick,
      },
      { key: 'email', label: t('EMAIL'), icon: 'mdi:email-outline', visible: !!user?.email },
      { key: 'notes', label: t('NOTES'), icon: 'mdi:note-text-outline', visible: true },
      { key: 'ticket', label: t('TICKET'), icon: 'mdi:ticket-confirmation', visible: true },
      { key: 'meetings', label: t('MEETINGS'), icon: 'mdi:calendar-month-outline', visible: true },
      { key: 'more', label: t('MORE'), icon: 'mdi:dots-vertical', visible: true },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [t, user]
  );

  const createdAtLabel = formatDate(user?.createdAt);

  return (
    <Card sx={{ p: 2, borderRadius: 3, boxShadow: 3 }}>
      <Stack spacing={3}>
        {/* HEADER - Responsive Direction */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          spacing={2}
          alignItems="center"
          sx={{ textAlign: { xs: 'center', sm: 'left' } }}
        >
          {isLoading ? (
            <Skeleton variant="circular" width={80} height={80} />
          ) : (
            <Box sx={{ flexShrink: 0 }}>
              <FormImgUploadField
                isEditable
                label={t('PROFILE')}
                name="ProfileURL"
                resolver={zodResolver(
                  validationSchema([{ name: 'ProfileURL', required: false }], t)
                )}
                defaultValue={user?.ProfileURL}
                handleOnSubmit={onSubmit}
                t={t}
                isEdit={isEdit}
              />
            </Box>
          )}

          <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
            {isLoading ? (
              <>
                <Skeleton
                  variant="text"
                  width="80%"
                  height={32}
                  sx={{ mb: 1, mx: { xs: 'auto', sm: 0 } }}
                />
                <Skeleton
                  variant="text"
                  width="60%"
                  height={20}
                  sx={{ mx: { xs: 'auto', sm: 0 } }}
                />
              </>
            ) : (
              <>
                <Typography
                  variant="h5"
                  fontWeight={700}
                  gutterBottom
                  sx={{
                    wordBreak: 'break-word', // Fix for long names cutting off
                    lineHeight: 1.2,
                  }}
                >
                  {user ? renderTruncatedTitle(String(renderName(user))) : '-'}
                </Typography>

                <Stack
                  direction="row"
                  spacing={1}
                  justifyContent={{ xs: 'center', sm: 'flex-start' }}
                  alignItems="center"
                  flexWrap="wrap"
                >
                  <Chip
                    label={t(chipLabel)}
                    size="small"
                    color="primary"
                    sx={{ fontWeight: 600 }}
                  />
                  {createdAtLabel && (
                    <Typography variant="caption" color="text.secondary">
                      {`Created ${createdAtLabel}`}
                    </Typography>
                  )}
                </Stack>
              </>
            )}
          </Box>
        </Stack>

        <Divider />

        {/* ACTIONS */}
        <Stack spacing={1}>
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <ActionIconButtons actions={actions} />
          </Box>

          <Stack spacing={1} sx={{ mt: 1 }}>
            {user?.email && (
              <CopyableContactRow
                icon="mdi:email-outline"
                value={user.email}
                onCopy={() => copy(user.email!, 'EMAIL_COPIED')}
              />
            )}
            {user?.phone && (
              <CopyableContactRow
                icon="solar:phone-bold"
                value={user.phone}
                onCopy={() => copy(user.phone!, 'PHONENUMBER_COPIED')}
              />
            )}
          </Stack>
        </Stack>

        {/* EXTRA SECTION */}
        {!isLoading && user && <Box sx={{ width: '100%' }}>{renderExtraSection?.(user)}</Box>}
      </Stack>
    </Card>
  );
}
