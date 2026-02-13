import type { RootState } from 'src/redux/store';

import { debounce } from 'es-toolkit';
import { useRef, useState, useEffect, useCallback } from 'react';

import { useAppSelector } from 'src/hook/hooks';
import { chatPannelData } from 'src/layouts/nav-config-dashboard';
import { useFilterChannelMutation } from 'src/pages/channel/slice/channelApi';

interface NavItemDataProps {
  title: string;
  disabled?: boolean;
  path: string;
  icon?: React.ReactNode;
  info?: string[] | React.ReactNode;
  caption?: string;
  roles?: string[];
  children?: NavItemDataProps[];
  type?: string;
}

interface NavSectionProps {
  subheader?: string;
  items: NavItemDataProps[];
}

export const useChannelList = ({
  setSelectedConversationId,
  handleCancelTemplate,
  handleCancelMedia,
}: {
  setSelectedConversationId: any;
  handleCancelTemplate: () => void;
  handleCancelMedia: () => void;
}) => {
  const [filterChannel, { isLoading, error }] = useFilterChannelMutation();
  const [selectedChannelName, setSelectedChannelName] = useState<string>('all');
  const [paths, setPaths] = useState<string>('all');

  const { loginApiData } = useAppSelector((state) => (state as RootState).auth);

  const [channelListData, setChannelListData] = useState<any[]>([]);
  const [chatPannelList, setChatPannelList] = useState<NavSectionProps[]>([]);
  const [totalPageCount, setTotalPageCount] = useState(0);

  const defaultFilterChannel = {
    filters: [],
    limit: 10,
    page: 1,
    search: '',
  };

  const [queryParams, setQueryParams] = useState(defaultFilterChannel);

  const fetchChannelList = useCallback(
    async (params: typeof defaultFilterChannel, isNewFilter: boolean) => {
      try {
        const res: any = await filterChannel(params).unwrap();
        setChannelListData((prev) => (isNewFilter ? res.list : [...prev, ...res.list]));
        setTotalPageCount(res.total);
        setQueryParams(params);
      } catch (err) {
        setChannelListData([]);
      }
    },
    [filterChannel]
  );

  useEffect(() => {
    if (loginApiData?.email) {
      fetchChannelList(defaultFilterChannel, true);
    }
    return () => {
      setChannelListData([]);
      setQueryParams(defaultFilterChannel);
      setSelectedChannelName('all');
      setPaths('all');
    };
  }, [loginApiData?.email, fetchChannelList]);

  const handleScrollPannel = useCallback(
    (event: React.UIEvent<HTMLElement>) => {
      const target = event.target as HTMLElement;
      const { scrollTop, scrollHeight, clientHeight } = target;
      const isNearBottom = scrollTop + clientHeight >= scrollHeight - 50;

      if (isNearBottom && !isLoading && channelListData.length < totalPageCount) {
        fetchChannelList({ ...queryParams, page: queryParams.page + 1 }, false);
      }
    },
    [isLoading, channelListData.length, totalPageCount, queryParams]
  );

  // Chat panel construction
  useEffect(() => {
    const updatedChatPannelData = chatPannelData
      .map((item) => {
        if (item.subheader === 'Channels') {
          return {
            ...item,
            items: (item?.items || []).flatMap((list) => {
              const matchingChannels = channelListData?.filter(
                (channel: any) => channel.channelType === list.type
              );

              if (matchingChannels?.length) {
                return matchingChannels.map((newdata: any) => ({
                  ...list,
                  title: newdata.channelName,
                  value: newdata.channelName.replace(/\s+/g, '_').toLocaleLowerCase(),
                  path: '',
                  id: 'inboxview',
                }));
              }

              return [];
            }),
          };
        }

        if (item.subheader === 'Inbox') {
          return {
            ...item,
            items: (item?.items || []).map((list) => ({
              ...list,
              path: '',
              value: list.title.toLocaleLowerCase(),
            })),
          };
        }

        return item;
      })
      .filter((item): item is { subheader?: string; items: any[] } => item !== null);

    setChatPannelList(updatedChatPannelData);
  }, [channelListData]);

  const handlePannelClick = (item: any) => {
    setSelectedChannelName(item.value);
    setPaths(item?.type?.toLocaleLowerCase() || item?.value?.toLocaleLowerCase());
    setSelectedConversationId(null);
    handleCancelTemplate();
    handleCancelMedia();
  };

  // ======================================================================================
  const scrollChannelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const target = scrollChannelRef.current;
    if (!target) return;

    const handleResize = debounce(() => {
      if (target.clientHeight > 0) {
        const itemHeight = 42;
        const newLimit = Math.max(10, Math.ceil(target.clientHeight / itemHeight));
        if (queryParams.limit !== newLimit) {
          fetchChannelList({ ...defaultFilterChannel, limit: newLimit }, true);
        }
      }
    }, 200);

    const observer = new ResizeObserver(handleResize);
    observer.observe(target);

    handleResize();

    // eslint-disable-next-line consistent-return
    return () => {
      observer.disconnect();
    };
  }, [queryParams.limit]);

  return {
    channelList: channelListData,
    chatPannelList,
    totalPageCount,
    isLoading,
    error,
    handleScrollPannel,
    handlePannelClick,
    selectedChannelName,
    paths,
    scrollChannelRef,
  };
};
