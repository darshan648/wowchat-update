import type { RootState } from 'src/redux/store';
import type { IconButtonProps } from '@mui/material/IconButton';

import { m } from 'framer-motion';
import { useBoolean } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import Tab from '@mui/material/Tab';
import Box from '@mui/material/Box';
import Tabs from '@mui/material/Tabs';
import Badge from '@mui/material/Badge';
import SvgIcon from '@mui/material/SvgIcon';
import Tooltip from '@mui/material/Tooltip';
import { List, Divider } from '@mui/material';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useCallContext } from 'src/pages/chat/channel/call/hooks/use-call-context';
import { SkeletonNotificationItem } from 'src/pages/chat/components/shared/misc/chat-skeleton';
import {
  useGetNotificationListMutation,
  useNotificationMarkAsReadMutation,
} from 'src/pages/setting/slice/notificationApi';

import { Iconify } from 'src/components/iconify';
import { Scrollbar } from 'src/components/scrollbar';
import { EmptyContent } from 'src/components/empty-content';
import { useSettingsContext } from 'src/components/settings';
import { RightDrawer } from 'src/components/right-drawer/RightDrawer';
import { varTap, varHover, transitionTap } from 'src/components/animate';

import { NotificationItem } from './notification-item';

import type { NotificationItemProps } from './notification-item';

export type NotificationsDrawerProps = IconButtonProps & {
  data?: NotificationItemProps['notification'][];
  loginApiData?: any;
};

export function NotificationsDrawer({ data = [], sx, ...other }: NotificationsDrawerProps) {
  const { value: open, onFalse: onClose, onTrue: onOpen } = useBoolean();
  const { loginApiData } = useAppSelector((state: RootState) => state.auth);

  const [getNotificationList] = useGetNotificationListMutation();
  const [notificationMarkAsRead, { isLoading }] = useNotificationMarkAsReadMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();
  const { handleNotification } = useCallContext();
  const settings = useSettingsContext();
  const { t } = useTranslate('translation');
  const router = useRouter();

  const [currentTab, setCurrentTab] = useState('all');

  const handleChangeTab = useCallback((event: React.SyntheticEvent, newValue: string) => {
    setCurrentTab(newValue);
    setNotifications([]);
    setPage(1);
  }, []);

  const [notifications, setNotifications] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);
  // const totalUnRead = notifications.filter((item) => item?.isUnRead === true).length;

  /*
   * ----------------------------------------------------------------------
   * Helper: Group a list of notifications by primaryActorId
   * ----------------------------------------------------------------------
   */
  const groupNotifications = (list: any[]) => {
    const groups: Record<string, any> = {};

    list.forEach((notification) => {
      // Use primaryActorId (Conversation ID) to group.
      const key = String(notification.primaryActorId || notification.id || 'unknown');

      if (!groups[key]) {
        groups[key] = {
          ...notification,
          count: 0,
          ids: [],
        };
      }

      groups[key].count += 1;
      groups[key].ids.push(notification.id);

      // Keep the latest notification details for display
      const storedTime = new Date(groups[key].updatedAt).getTime();
      const currentTime = new Date(notification.updatedAt).getTime();

      if (currentTime > storedTime) {
        const { count, ids } = groups[key];
        groups[key] = {
          ...notification,
          count,
          ids,
        };
      }
    });

    return Object.values(groups);
  };

  const handleMarkAllAsRead = async () => {
    if (!loginApiData || !('id' in loginApiData)) {
      return;
    }
    const payload = {
      userId: 'id' in loginApiData && loginApiData.id,
      markAsReadAll: true,
    };
    await notificationMarkAsRead(payload).unwrap();
    fetchNotifications(1);
  };

  const handleClickNotification = async (selectedNotificationGroup: any) => {
    onClose();
    handleNotification(selectedNotificationGroup?.primaryActorId);
    router.replace(paths.chat.root);

    // Mark all notifications in the group as read
    if (!selectedNotificationGroup.isRead || selectedNotificationGroup.count > 0) {
      // We mark the latest one, assuming backend handles conversation read status,
      // OR we can just mark the group.
      // For now, sending the ID of the displayed (latest) notification.
      // If precise individual read status is needed, we might need a bulk API.
      const payload = {
        id: selectedNotificationGroup?.id,
      };

      try {
        await notificationMarkAsRead(payload).unwrap();
        // Optimistic refresh
        fetchNotifications(1);
      } catch (err) {
        console.error(err);
      }
    }
  };

  const renderHead = () => (
    <Box sx={{ display: 'flex', flexDirection: 'column' }}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexDirection: settings.state.direction === 'rtl' ? 'row-reverse' : 'row',
          mb: 1,
        }}
      >
        <Typography variant="h6">{t('NOTIFICATIONS')}</Typography>
        <Box sx={{ flexDirection: 'flex' }}>
          <IconButton
            color="primary"
            onClick={handleMarkAllAsRead}
            disabled={
              notifications?.filter((item) => !item?.isRead)?.length === 0 || loading || isLoading
            }
          >
            <Tooltip title={t('MARK_ALL_AS_READ')}>
              <Iconify icon="eva:done-all-fill" />
            </Tooltip>
          </IconButton>
        </Box>
      </Box>
    </Box>
  );

  const renderList = () => (
    <Scrollbar>
      <Box component="ul">
        {[...notifications]
          ?.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
          ?.map((notification, index) => (
            <Box component="li" key={notification.id || index} sx={{ display: 'flex' }}>
              <NotificationItem
                notification={notification}
                handleClickNotification={() => handleClickNotification(notification)}
              />
            </Box>
          ))}
      </Box>
    </Scrollbar>
  );
  // ==============================================================================================================================================
  const profileUrlCache = new Map<string, string>(); // userId => final profile URL
  const profileUrlPromises = new Map<string, Promise<string>>(); // userId => Promise<string>

  const resolveProfileUrl = async (
    rawProfile: string | undefined,
    userId: string
  ): Promise<string> => {
    if (!rawProfile || typeof rawProfile !== 'string') return '';

    if (profileUrlCache.has(userId)) {
      return profileUrlCache.get(userId)!;
    }

    let profileUrlPromise = profileUrlPromises.get(userId);
    if (!profileUrlPromise) {
      profileUrlPromise = (async () => {
        try {
          if (rawProfile.startsWith('http')) {
            return rawProfile;
          }
          const fileUrl = await getMediaUrl({ fileName: rawProfile }).unwrap();
          return fileUrl;
        } catch {
          return rawProfile;
        }
      })();
      profileUrlPromises.set(userId, profileUrlPromise);
    }

    const finalUrl = await profileUrlPromise;
    profileUrlCache.set(userId, finalUrl);
    return finalUrl;
  };
  const fetchNotifications = async (pageNum: number) => {
    if (loading) return;
    setLoading(true);
    try {
      const filters = [
        { fieldname: 'createdAt', sort: 1 },
        {
          fieldname: 'userId',
          search: loginApiData && 'id' in loginApiData && loginApiData.id,
        },
      ];

      if (currentTab === 'unread') {
        filters.push({ fieldname: 'isRead', search: false } as any);
      } else if (currentTab === 'read') {
        filters.push({ fieldname: 'isRead', search: true } as any);
      }

      const response = await getNotificationList({
        filters,
        globalSearch: '',
        page: pageNum,
        limit: 50,
      }).unwrap();

      const notificationsres = Array.isArray(response?.list) ? response.list : [];

      const enrichedPayloads = await Promise.all(
        notificationsres.map(async (n: any) => {
          const userId = String(n.primaryActorId || n.id || 'unknown');
          const rawProfile = n?.meta?.conversation?.contact?.ProfileURL;
          const profileUrl = await resolveProfileUrl(rawProfile, userId);
          return { ...n, profileUrl };
        })
      );

      setNotifications((prev) => {
        if (pageNum === 1) {
          return groupNotifications(enrichedPayloads);
        } else {
          // Merge new items into existing groups
          const currentGroups = [...prev];
          const newGroups = groupNotifications(enrichedPayloads);

          // Convert current groups to map for easier merging
          const groupsMap: Record<string, any> = {};
          currentGroups.forEach((g) => {
            const key = String(g.primaryActorId || g.id || 'unknown');
            groupsMap[key] = g;
          });

          newGroups.forEach((g) => {
            const key = String(g.primaryActorId || g.id || 'unknown');
            if (groupsMap[key]) {
              const existing = groupsMap[key];
              // Merge logic: Combine IDs, sum counts (careful with overlap), pick latest.
              // Since we pagination brings older items, we usually just want to ADD them to the group.
              // Check for duplicate IDs first
              const combinedIds = [...new Set([...existing.ids, ...g.ids])];
              const combinedCount = combinedIds.length; // Recalculate count based on unique IDs

              // Use whichever is newer (likely existing, since page 2 is older)
              const existingTime = new Date(existing.updatedAt).getTime();
              const newTime = new Date(g.updatedAt).getTime();

              groupsMap[key] = {
                ...(existingTime >= newTime ? existing : g),
                count: combinedCount,
                ids: combinedIds,
              };
            } else {
              groupsMap[key] = g;
            }
          });

          return Object.values(groupsMap);
        }
      });

      setTotalPages(response.totalPages);
      setPage(pageNum);
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleScrollNotification = useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
      setTotalPages((prev) => prev);
      if (loading || page >= totalPages) return;

      if (scrollTop + clientHeight >= scrollHeight - 1) {
        setLoading(true);
        fetchNotifications(page + 1);
      }
    },
    [loading, page, totalPages]
  );

  // ==============================================================================================================================================

  useEffect(() => {
    const handleMessage = async (event: MessageEvent) => {
      if (!event.data || typeof event.data !== 'object') return;

      const { type, payload } = event.data as { type: string; payload: any };

      if (type === 'NOTIFICATION_UPSERT') {
        // Handle both single object and array payloads (normalized to array)
        let notificationsToProcess = Array.isArray(payload) ? payload : [payload];

        // Normalize notifications
        notificationsToProcess = notificationsToProcess.map((n: any) => {
          const meta = n.meta || n.data || {};
          const conversation = meta.conversation || {};

          return {
            ...n,
            meta, // Ensure meta is populated (either from original or data)
            id: n.id || conversation.id || n.entityId, // Fallback for ID
            primaryActorId: n.primaryActorId || conversation.contactId || conversation.id, // Fallback for actor ID
            updatedAt: n.updatedAt || n.createdAt, // Fallback for timestamp
            isUnRead: n.isUnRead !== undefined ? n.isUnRead : true, // Default to unread
            isRead: n.isRead !== undefined ? n.isRead : false, // Default to unread
            // Ensure primaryActor structure exists if not present
            primaryActor:
              n.primaryActor ||
              (conversation.contact
                ? {
                    ...conversation.contact,
                    ProfileURL: conversation.contact.ProfileURL,
                  }
                : {}),
          };
        });

        // 1. Resolve profiles for all notifications in parallel
        const enrichedPayloads = await Promise.all(
          notificationsToProcess.map(async (n: any) => {
            const userId = String(n.primaryActorId || n.id || 'unknown');
            const rawProfile = n?.meta?.conversation?.contact?.ProfileURL;
            const profileUrl = await resolveProfileUrl(rawProfile, userId);

            return {
              ...n,
              primaryActor: {
                ...n.primaryActor,
                ProfileURL: profileUrl,
              },
            };
          })
        );

        // 2. Batch update state
        setNotifications((prev: any[]) => {
          // Initialize map with existing groups
          const groupsMap = new Map<string, any>();
          prev.forEach((g) => {
            const key = String(g.primaryActorId || g.id || 'unknown');
            groupsMap.set(key, g);
          });

          // Process and merge each new notification
          enrichedPayloads.forEach((enrichedPayload) => {
            const key = String(enrichedPayload.primaryActorId || enrichedPayload.id || 'unknown');
            const existingGroup = groupsMap.get(key);

            if (existingGroup) {
              // Avoid duplicate IDs
              const ids = existingGroup.ids.includes(enrichedPayload.id)
                ? existingGroup.ids
                : [...existingGroup.ids, enrichedPayload.id];

              // Determine which is newer using updatedAt
              const existingTime = new Date(existingGroup.updatedAt).getTime();
              const newTime = new Date(enrichedPayload.updatedAt).getTime();

              // Use the newer notification object as the group representative
              const latestPayload = newTime >= existingTime ? enrichedPayload : existingGroup;

              groupsMap.set(key, {
                ...latestPayload,
                count: ids.length,
                ids,
              });
            } else {
              // Create new group
              groupsMap.set(key, {
                ...enrichedPayload,
                count: 1,
                ids: [enrichedPayload.id],
              });
            }
          });

          return Array.from(groupsMap.values());
        });
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    if (loginApiData) {
      fetchNotifications(1);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loginApiData, currentTab]);

  if (loading || isLoading) {
    <Box sx={{ bgcolor: '#fff', borderRadius: 2 }}>
      <List>
        {Array.from(new Array(5)).map((_, index) => (
          <SkeletonNotificationItem key={index} />
        ))}
      </List>
    </Box>;
  }

  // ==============================================================================================================================================

  // Update browser title with unread count
  useEffect(() => {
    const unreadCount = notifications.filter((item) => !item.isRead).length;
    if (unreadCount > 0) {
      document.title = `(${unreadCount}) ${t('NOTIFICATIONS')} | WowChat`;
    } else {
      document.title = 'WowChat'; // Or restore original title if stored
    }

    // Cleanup to restore title on unmount (optional)
    return () => {
      // document.title = 'WowChat';
    };
  }, [notifications, t]);

  // Calculate counts
  const allCount = notifications.length;
  const unreadCount = notifications.filter((item) => !item.isRead).length;
  const readCount = notifications.filter((item) => item.isRead).length;

  return (
    <>
      <Tooltip title={t('NOTIFICATIONS')} placement="bottom" arrow>
        <IconButton
          component={m.button}
          whileTap={varTap(0.96)}
          whileHover={varHover(1.04)}
          transition={transitionTap()}
          aria-label="Notifications button"
          onClick={onOpen}
          sx={sx}
          {...other}
        >
          <Badge badgeContent={unreadCount} color="error">
            <SvgIcon>
              <path d="m12.594 23.258l-.012.002l-.071.035l-.02.004l-.014-.004l-.071-.036q-.016-.004-.024.006l-.004.01l-.017.428l.005.02l.01.013l.104.074l.015.004l.012-.004l.104-.074l.012-.016l.004-.017l-.017-.427q-.004-.016-.016-.018m.264-.113l-.014.002l-.184.093l-.01.01l-.003.011l.018.43l.005.012l.008.008l.201.092q.019.005.029-.008l.004-.014l-.034-.614q-.005-.019-.02-.022m-.715.002a.02.02 0 0 0-.027.006l-.006.014l-.034.614q.001.018.017.024l.015-.002l.201-.093l.01-.008l.003-.011l.018-.43l-.003-.012l-.01-.01z" />
              <path
                fill="currentColor"
                d="M5 9a7 7 0 0 1 14 0v3.764l1.822 3.644A1.1 1.1 0 0 1 19.838 18h-3.964a4.002 4.002 0 0 1-7.748 0H4.162a1.1 1.1 0 0 1-.984-1.592L5 12.764zm5.268 9a2 2 0 0 0 3.464 0zM12 4a5 5 0 0 0-5 5v3.764a2 2 0 0 1-.211.894L5.619 16h12.763l-1.17-2.342a2 2 0 0 1-.212-.894V9a5 5 0 0 0-5-5"
              />
            </SvgIcon>
          </Badge>
        </IconButton>
      </Tooltip>
      <RightDrawer open={open} onClose={onClose} title={renderHead()}>
        <Tabs value={currentTab} onChange={handleChangeTab} variant="fullWidth">
          <Tab value="all" label={t('ALL') || 'All'} />
          <Tab value="unread" label={t('UNREAD') || 'Unread'} />
          <Tab value="read" label={t('READ') || 'Read'} />
        </Tabs>

        <Divider />

        <Box
          sx={{
            height: '100%',
            overflowY: 'auto',
            mt: 1,
          }}
          onScroll={handleScrollNotification}
        >
          {renderList()}

          {notifications?.length === 0 && !loading && (
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
              }}
            >
              <EmptyContent title={t('NO_NEW_NOTIFICATIONS')} />
            </Box>
          )}
        </Box>
      </RightDrawer>
    </>
  );
}
