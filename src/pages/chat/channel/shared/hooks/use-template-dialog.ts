import { useState, useCallback } from 'react';

// ----------------------------------------------------------------------

interface UseTemplateDialogParams {
  getTamplate: any;
  recipients: any;
  channelType?: string;
}

export function useTemplateDialog({
  getTamplate,
  recipients,
  channelType,
}: UseTemplateDialogParams) {
  const [templates, setTemplates] = useState<any[]>([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [totalPages, setTotalPages] = useState(0);
  const [filterQuery, setFilterQuery] = useState('');
  const [anchorEl, setAnchorEl] = useState<boolean | null>(null);
  const open = Boolean(anchorEl);

  const fetchTemplate = async (pageNum: number, reset = false) => {
    if (loading) return;
    setLoading(true);

    try {
      const response = await getTamplate({
        filters: [
          {
            fieldname: 'status',
            search: recipients?.channel?.channelType === 'LINE' ? 'ACTIVE' : 'APPROVED',
          },
          ...(recipients?.channel?.channelType === 'WHATSAPP'
            ? [
                {
                  fieldname: 'channelId',
                  search: recipients?.channelId,
                },
              ]
            : []),
        ],
        ...(recipients?.channel?.channelType === 'LINE' && {
          channelType: recipients?.channel?.channelType,
        }),
        limit: 10,
        page: pageNum,
        globalSearch: filterQuery,
      }).unwrap();

      if (response?.list?.length) {
        const updatedField = response.list.map((template: any) => ({
          templateName: template?.components?.template?.title ?? template?.name,
          templateType: template?.components?.type ?? '',
          ...template,
        }));
        setTemplates((prev) => (reset ? updatedField : [...prev, ...updatedField]));
        setPage(pageNum);
        setTotalPages(response.totalPages || 0);
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredTemplates = useCallback(
    (query: string) => {
      if (!open) return;
      setFilterQuery(query);
      setPage(1);
      getTamplate({
        filters: [
          {
            fieldname: 'status',
            search: recipients?.channel?.channelType === 'LINE' ? 'ACTIVE' : 'APPROVED',
          },
          ...(recipients?.channel?.channelType === 'WHATSAPP'
            ? [
                {
                  fieldname: 'channelId',
                  search: recipients?.channelId,
                },
              ]
            : []),
        ],
        ...(recipients?.channel?.channelType === 'LINE' && {
          channelType: recipients?.channel?.channelType,
        }),
        limit: 10,
        page: 1,
        globalSearch: query,
      })
        .unwrap()
        .then((res: any) => {
          const updatedField = res.list.map((template: any) => ({
            templateName: template?.components?.template?.title ?? template?.name,
            templateType: template?.components?.type ?? '',
            ...template,
          }));
          setTemplates(updatedField);
          setTotalPages(res.totalPages);
        });
    },
    [open, getTamplate, recipients]
  );

  const handleScroll = useCallback(
    (event: React.UIEvent<HTMLDivElement>) => {
      const { scrollTop, scrollHeight, clientHeight } = event.currentTarget;
      if (loading || page >= totalPages) return;

      if (scrollTop + clientHeight >= scrollHeight - 1) {
        setLoading(true);
        fetchTemplate(page + 1);
      }
    },
    [loading, page, totalPages]
  );

  const openDialog = () => setAnchorEl(true);

  const closeDialog = () => {
    setTemplates([]);
    setPage(1);
    setTotalPages(0);
    setFilterQuery('');
    setAnchorEl(false);
  };

  return {
    templates,
    page,
    loading,
    totalPages,
    filterQuery,
    anchorEl,
    open,
    fetchTemplate,
    getFilteredTemplates,
    handleScroll,
    openDialog,
    closeDialog,
  };
}
