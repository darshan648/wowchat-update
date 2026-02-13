import type { TableHeadCellProps } from 'src/components/table';

import { useBoolean } from 'minimal-shared/hooks';
import { useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import { Chip } from '@mui/material';
import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';

import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';
import TamplatePreview from 'src/pages/setting/components/templates/components/tamplatePreview';
import { useFilterTemplateMutation } from 'src/pages/setting/components/templates/slice/templateApi';

import { toast } from 'src/components/snackbar';
import { TableCustom, useTableConfig } from 'src/components/table';

import { useCampaignContext } from '../hooks';

export function CreateTemplate() {
  const theme = useTheme();
  const { t } = useTranslate('translation');
  const tamplatePreviewMenu = useBoolean();

  const [filterTemplate] = useFilterTemplateMutation();
  const { state, onChangeStep, onTamplateSelect } = useCampaignContext();

  const { campaignType, channel } = state?.campaignform || {};

  const [templateList, setTemplateList] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string[]>([]);
  const [previewTemplate, setPreviewTemplate] = useState<any>(null);

  /* -------------------- SYNC SELECTED TEMPLATE -------------------- */
  useEffect(() => {
    if (state?.selectedTemplate?.id) {
      setSelectedTemplate([state.selectedTemplate.id]);
    }
  }, [state?.selectedTemplate]);

  /* -------------------- TABLE CONFIG -------------------- */
  const TemplateHead: TableHeadCellProps[] = [
    {
      id: 'tamplateName',
      label: t('TAMPLATE_NAME'),
      width: 150,
      filterable: true,
      isDisable: true,
    },
    { id: 'channelname', label: t('CHANNEL_NAME'), width: 150, filterable: true },
    { id: 'createdAt', label: t('CREATED_DATE'), width: 100 },
    { id: 'updatedAt', label: t('UPDATED_DATE'), width: 100 },
    { id: 'status', label: t('STATUS'), width: 100 },
    { id: 'previewAction', label: t('ACTIONS'), width: 100 },
  ];

  const TemplateFields = ['tamplateName', 'channelname', 'createdAt', 'status', 'updatedAt'];

  // useTableConfig with field mapping
  const tableConfig = useTableConfig({
    moduleName: 'ACCOUNT',
    fields: TemplateFields,
    fieldMap: {
      tamplateName: 'name',
      channelname: 'channel.channelName',
    },
    defaultSort: 'createdAt',
    customTransform: (filters, newParams) => {
      // Add campaign-specific filters
      const campaignFilters = [
        ...filters,
        {
          fieldname: 'status',
          search: campaignType === 'WHATSAPP' ? 'APPROVED' : 'ACTIVE',
        },
      ];

      if (campaignType === 'WHATSAPP' && channel) {
        campaignFilters.push({ fieldname: 'channelId', search: channel });
      }

      return campaignFilters;
    },
  });

  /* -------------------- API CALL -------------------- */
  useEffect(() => {
    const hasRequiredFilter =
      tableConfig.queryParams.filters.some((f: any) => f.fieldname === 'channelId' && f.search) ||
      campaignType;

    if (!hasRequiredFilter) return;

    const fetchTemplates = async () => {
      try {
        tableConfig.setLoader(true);
        const apiParams = {
          ...tableConfig.queryParams,
          channelType: campaignType,
        };
        const res: any = await filterTemplate(apiParams).unwrap();

        setTemplateList(
          res.list.map((templateNew: any) => ({
            tamplateName: templateNew?.name || templateNew?.components?.template?.title,
            channelname: templateNew?.channel?.channelName || '',
            ...templateNew,
          }))
        );
        tableConfig.setTotalCount(res.totalPages);
      } catch (err) {
        console.error(err);
      } finally {
        tableConfig.setLoader(false);
      }
    };

    fetchTemplates();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tableConfig.queryParams, campaignType]);

  /* -------------------- HANDLERS -------------------- */
  const handlePreview = (id: string) => {
    setPreviewTemplate(templateList.find((tem) => tem.id === id));
    tamplatePreviewMenu.onTrue();
  };

  const handleRowSelection = useCallback((rows: string[]) => {
    setSelectedTemplate(rows);
  }, []);

  const editHref = (id: string): string => paths.account.details(id);

  /* -------------------- UI -------------------- */
  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
        <Chip
          label={`${selectedTemplate.length} ${t('SELECTED')}`}
          color="primary"
          variant={selectedTemplate.length ? 'filled' : 'outlined'}
        />
      </Box>

      <TableCustom
        columns={TemplateHead}
        data={templateList}
        {...tableConfig}
        actionButton={t('SYNC_TAMPLATES')}
        editHref={editHref}
        handlePreview={handlePreview}
        isShowCreateBtn={false}
        isCampaining
        isCampaignTamplate
        getSelectedRows={handleRowSelection}
      />

      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 2,
          mt: 6,
          pt: 3,
          borderTop: `1px solid ${theme.palette.divider}`,
        }}
      >
        <Button variant="outlined" onClick={() => onChangeStep('back')}>
          {t('BACK')}
        </Button>

        <Button
          variant="contained"
          disabled={!selectedTemplate.length}
          onClick={() => {
            if (!selectedTemplate.length) {
              toast.error(t('PLEASE_SELECT_TAMPLATES'));
              return;
            }
            onChangeStep('next');
            const tpl = templateList.find((tem: any) => tem.id === selectedTemplate[0]);
            if (tpl) {
              onTamplateSelect?.(tpl);
            }
          }}
        >
          {t('CONTINUE')}
        </Button>
      </Box>

      <TamplatePreview
        open={tamplatePreviewMenu.value}
        onClose={tamplatePreviewMenu.onFalse}
        selectedUser={previewTemplate}
      />
    </Box>
  );
}
