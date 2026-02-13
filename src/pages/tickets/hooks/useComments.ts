import type { RootState } from 'src/redux/store';

import { toast } from 'sonner';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useRef, useState, useEffect, useCallback } from 'react';

import { timeAgo } from 'src/utils/timeAgo';
import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';

import { defaultFilter } from '../tickets.types';
import { useAddCommentMutation, useGetCommentListMutation } from '../slice/ticketApi';

import type { IsetQueryParamsHandler } from './useGetAssigneeList';
import type { ITicket, IComment, IDefaultFilter, IAddCommentParams } from '../tickets.types';

interface IUseComments {
  currentTicket: ITicket | null;
  onClose?: () => void;
  handleResetAttachment?: any;
}

type TicketDetailSchemaType = { comment: string };

const fldList = [{ name: 'comment', required: false }];
const defaultValues: TicketDetailSchemaType = { comment: '' };

type Attachment = {
  file: File;
  preview: string; // base64 for images, icon URL for others
};

export const useComments = ({ currentTicket, onClose, handleResetAttachment }: IUseComments) => {
  const { t } = useTranslate('translation');
  const createTicketSchema = validationSchema(fldList, t);
  const [attachments, setAttachments] = useState<any>([]);
  const [attachmentsGCSPath, setAttachmentsGCSPath] = useState<any>([]);

  const methods = useForm<TicketDetailSchemaType>({
    resolver: zodResolver(createTicketSchema),
    defaultValues,
  });
  const { handleSubmit, watch, setValue } = methods;

  const watchComment = watch('comment' as keyof TicketDetailSchemaType);

  const initialPaginationVal = { fetched: 0, total: 0 };

  const scrollRef = useRef<HTMLDivElement>(null);
  const debouncedPagination = useRef<NodeJS.Timeout | null>(null);

  const [queryParams, setQueryParams] = useState<IDefaultFilter | null>(null);
  const [commentList, setCommentList] = useState<IComment[] | []>([]);
  const [commentPagination, setCommentPagination] = useState(initialPaginationVal);
  const [commentListLoader, setCommentListLoader] = useState(false);

  const { loginApiData } = useAppSelector(
    (state: RootState & { auth: RootState['auth'] }) => state.auth
  );

  const [addComment, { isLoading: addCommentLoader }] = useAddCommentMutation();
  const [getCommentList] = useGetCommentListMutation();
  const [getMediaUrl] = useGetMediaUrlMutation();

  const getProfileUrl = async (filePath: string | null) => {
    if (filePath) {
      if (filePath.startsWith('http')) return filePath;
      const { data: uploadFileUrl } = await getMediaUrl({ fileName: filePath });
      return uploadFileUrl || '';
    }
    return '';
  };

  const setResponseFunc = async (
    res: { list: IComment[]; total: number },
    queryParam: IDefaultFilter
  ) => {
    setCommentPagination((prev) => ({
      fetched: prev.fetched + res.list.length,
      total: res.total,
    }));

    const updatedList = await Promise.all(
      res.list.map(async (item) => ({
        ...item,
        createdAt: timeAgo(item.createdAt, t),
        ProfileURL: await getProfileUrl(item.ProfileURL),
      }))
    );
    // setCommentList(updatedList);
    setCommentList((prev) =>
      queryParam.page === 1 ? [...updatedList] : [...prev, ...updatedList]
    );

    // Safety check: if list is empty, assume we reached the end to prevent infinite loops
    if (res.list.length === 0) {
      setCommentPagination((prev) => ({ ...prev, fetched: prev.total }));
    }
  };

  const queryParamsHandler = ({ type, value }: IsetQueryParamsHandler) => {
    switch (type) {
      case 'pagination':
        if (debouncedPagination.current) return;

        debouncedPagination.current = setTimeout(() => {
          setQueryParams((prev) => {
            if (!prev) return prev;
            return { ...prev, page: prev.page + 1 };
          });
          debouncedPagination.current = null;
        }, 300); // adjust delay as needed
        break;
      case 'reset':
        setQueryParams((prev) => {
          if (!prev) return prev;
          return { ...prev, page: 1 };
        });
        break;
      default:
        break;
    }
  };

  const checkIsBottomReached = useCallback(
    (target: any) => {
      const commentHasMore = commentPagination.fetched < commentPagination.total;
      // const isBottom = target.scrollHeight - target.scrollTop <= target.clientHeight + 1;
      // const isBottom = target.scrollHeight - target.scrollTop === target.clientHeight;
      const isBottom = Math.abs(target.scrollHeight - target.scrollTop - target.clientHeight) <= 5;

      if (isBottom && !commentListLoader && commentHasMore) {
        queryParamsHandler({ type: 'pagination' });
      }
    },
    [commentPagination.fetched, commentPagination.total, commentListLoader]
  );

  const handleScroll = (event: React.UIEvent<HTMLDivElement>) => {
    const target = event.currentTarget;
    checkIsBottomReached(target);
  };

  // const getCommentListFunc = useCallback(
  //   async (params: IDefaultFilter) => {
  //     getCommentList(params)
  //       .unwrap()
  //       .then((res) => {
  //         setResponseFunc(res, params);
  //         setCommentListLoader(false);
  //       })
  //       .catch((err) => {
  //         setCommentListLoader(false);
  //       });
  //   },
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  //   [getCommentList]
  // );

  const getCommentListFunc = useCallback(
    async (params: IDefaultFilter) => {
      setCommentListLoader(true); // <-- Set loading state
      try {
        const res = await getCommentList(params).unwrap();
        await setResponseFunc(res, params);
      } catch (err) {
        console.error('Failed to fetch comments:', err);
      } finally {
        setCommentListLoader(false); // <-- Reset loading state
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getCommentList]
  );

  const onAddCommentHandler = handleSubmit((data: TicketDetailSchemaType) => {
    const params: IAddCommentParams = {
      ticketId: currentTicket?.id ?? '',
      userId: loginApiData && 'id' in loginApiData ? loginApiData.id : '',
      content: data.comment ?? '',
      fileType: attachmentsGCSPath[0]?.mimeType,
      fileUrl: attachmentsGCSPath[0]?.filePath,
      filename: attachments[0]?.file?.name || '',
    };

    addComment(params)
      .unwrap()
      .then((res) => {
        if (res.success) {
          toast.success(t('COMMENT_ADDED_SUCCESSFULLY'));
          setValue('comment', '');
          setCommentPagination(initialPaginationVal);
          queryParamsHandler({ type: 'reset' });
          // getCommentListFunc(updatedQueryParams);
          setAttachments([]);
          setAttachmentsGCSPath([]);
          handleResetAttachment();
          if (onClose) {
            onClose();
          }
        }
      })
      .catch((err) => {
        setAttachments([]);
        setAttachmentsGCSPath([]);
        handleResetAttachment();
        toast.error('Comment adding failed');
      });
  });

  useEffect(() => {
    const target = scrollRef.current;
    if (!target) return;

    const observer = new ResizeObserver(() => {
      checkIsBottomReached(target);
    });
    observer.observe(target);

    // eslint-disable-next-line consistent-return
    return () => observer.disconnect();
  }, [checkIsBottomReached]);

  useEffect(() => {
    if (currentTicket?.id) {
      setQueryParams({
        ...defaultFilter,
        limit: 5,
        filters: [
          ...defaultFilter.filters,
          { fieldname: 'ticketId', search: currentTicket?.id ?? '' },
        ],
      });
    }
  }, [currentTicket?.id]);

  useEffect(() => {
    if (queryParams && queryParams.filters[1].search) {
      getCommentListFunc(queryParams);
    }
  }, [queryParams, getCommentListFunc]);

  return {
    formMethods: methods,
    watchComment,
    scrollRef,
    commentList,
    commentListLoader,
    handleScroll,
    onAddCommentHandler,
    addCommentLoader,
    attachmentsGCSPath,
    setAttachmentsGCSPath,
    setAttachments,
    attachments,
  };
};
