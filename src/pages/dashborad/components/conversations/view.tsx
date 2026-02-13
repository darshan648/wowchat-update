import { useMemo } from 'react';

import Grid from '@mui/material/Grid2';
import { Box, Chip, Skeleton, Typography } from '@mui/material';

import { paths } from 'src/routes/paths';

import { localTimeZone } from 'src/utils/commonUtils';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import SectionError from '../common/section-error';
import { KeyMetricWidget } from './components/key-metric-widget';
import { MessageActivityChart } from './components/message-activity-chart';
import { useConversationsSection } from './hooks/use-conversations-section';
import { ConversationStatusCard } from './components/conversation-status-card';

// ----------------------------------------------------------------------

type Props = {
  dateRange: { startDate: string; endDate: string } | null;
  timeRangeValue: any;
};

export default function ConversationsSection({ dateRange, timeRangeValue }: Props) {
  const { t } = useTranslate('translation');

  const payloadRange = useMemo(
    () =>
      dateRange
        ? {
            ...dateRange,
            timezone: localTimeZone === 'Asia/Calcutta' ? 'Asia/Kolkata' : localTimeZone,
          }
        : null,
    [dateRange]
  );

  const {
    MessageDetails,
    totalStatistics,
    conversationDetail,
    AccCount,
    contactCount,
    userCount,
    isGettingMessageDetail,
    isGettingConversationDetail,
    isGettingAccountCount,
    isGettingContactCount,
    isGettingUserDetail,
    isUserView,
    isMessageError,
    isConversationError,
    isAccountError,
    isContactError,
    isUserError,
  } = useConversationsSection({ dateRange: payloadRange, timeRangeValue });

  const renderLoadingSkeletons = (count: number, height = 120) =>
    Array.from({ length: count }).map((_, index) => (
      <Grid size={{ xs: 12, sm: 6, md: 3 }} key={index}>
        <Skeleton
          variant="rectangular"
          height={height}
          sx={{
            borderRadius: 2,
            bgcolor: 'background.neutral',
          }}
        />
      </Grid>
    ));

  return (
    <>
      {/* Conversations Heading */}
      <Box sx={{ mb: 6 }}>
        <Typography
          variant="h5"
          gutterBottom
          sx={{
            display: 'flex',
            alignItems: 'center',
            mb: 3,
          }}
        >
          <Iconify icon="solar:chat-line-bold" width={24} sx={{ mr: 1 }} />
          {t('CONVERSATIONS')}
          <Chip label={t('LIVE')} size="small" color="success" sx={{ ml: 1 }} />
        </Typography>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 9 }}>
            {isMessageError ? (
              <SectionError sx={{ height: '100%', minHeight: '400px' }} />
            ) : (
              <MessageActivityChart
                title={t('MESSAGE_ACTIVITY')}
                sx={{ height: '100%', minHeight: '400px', py: 3 }}
                chart={MessageDetails}
                messageFilter={timeRangeValue}
                totalStatistics={totalStatistics}
                isGettingMessageDetail={isGettingMessageDetail}
              />
            )}
          </Grid>

          <Grid size={{ xs: 12, md: 3 }}>
            <Typography variant="h6" gutterBottom sx={{ fontSize: '0.875rem', opacity: 0.8 }}>
              {t('KEY_METRICS')}
            </Typography>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {isGettingContactCount ? (
                <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 2 }} />
              ) : isContactError ? (
                <SectionError sx={{ height: 100, py: 2 }} />
              ) : (
                <KeyMetricWidget
                  title={t('CONTACTS')}
                  total={contactCount}
                  icon="fluent:contact-card-24-filled"
                  chart={{ series: 48 }}
                  upadtehref={paths.contact.root}
                  color="info"
                />
              )}

              {isGettingAccountCount ? (
                <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 2 }} />
              ) : isAccountError ? (
                <SectionError sx={{ height: 100, py: 2 }} />
              ) : (
                <KeyMetricWidget
                  title={t('ACCOUNTS')}
                  total={AccCount}
                  icon="mdi:account-balance"
                  chart={{ series: 48 }}
                  upadtehref={paths.account.root}
                  color="success"
                />
              )}

              {isUserView &&
                (isGettingUserDetail ? (
                  <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 2 }} />
                ) : isUserError ? (
                  <SectionError sx={{ height: 100, py: 2 }} />
                ) : (
                  <KeyMetricWidget
                    title={t('ACTIVE_USERS')}
                    total={userCount?.find((item: any) => item.status === 'ACTIVE')?._count || 0}
                    icon="ph:user-bold"
                    chart={{ series: 48 }}
                    upadtehref={paths.setting.user.root}
                    color="warning"
                  />
                ))}
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* Conversation Status Cards */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h6" gutterBottom sx={{ mb: 2 }}>
          {t('CONVERSATION_STATUS')}
        </Typography>
        {isConversationError ? (
          <SectionError sx={{ my: 3 }} />
        ) : (
          <Box
            sx={{
              gap: 2,
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(1, 1fr)',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(4, 1fr)',
              },
            }}
          >
            {isGettingConversationDetail
              ? renderLoadingSkeletons(4)
              : conversationDetail.map((conversation: any) => (
                  <ConversationStatusCard
                    title={conversation.title}
                    key={conversation.title}
                    total={conversation.total}
                    color={conversation.color}
                    icon={conversation.icon}
                  />
                ))}
          </Box>
        )}
      </Box>
    </>
  );
}
