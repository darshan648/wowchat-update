import { toast } from 'sonner';
import { Icon } from '@iconify/react';
import { useNavigate } from 'react-router';
import React, { useState, useEffect } from 'react';

import { useTheme } from '@mui/material/styles';
import {
  Box,
  Chip,
  Paper,
  Button,
  Select,
  Switch,
  MenuItem,
  Collapse,
  TextField,
  Typography,
  InputLabel,
  IconButton,
  FormControl,
  FormHelperText,
  FormControlLabel,
} from '@mui/material';

import { paths } from 'src/routes/paths';

import { useTranslate } from 'src/locales';
import { useFilterChannelMutation } from 'src/pages/channel/slice/channelApi';

import { useUpdateLineTemplateMutation } from '../../slice/linetemplateapi';

interface Action {
  type: 'Text' | 'URL' | 'Postback';
  text: string;
}

interface TemplateData {
  itemName: string;
  actions: Action[];
}

interface LineTemplateFormProps {
  data: any;
  isLoading?: boolean;
}

export default function LineTemplateForm({ data, isLoading = false }: LineTemplateFormProps) {
  const extractedData: TemplateData | null = data
    ? {
        itemName: data?.components?.template?.title || data?.name || '',
        actions:
          (
            data?.components?.template?.actions || data?.components?.template?.columns?.[0]?.actions
          )?.map((a: any) => ({
            type:
              a.type === 'message'
                ? 'Text'
                : a.type === 'uri'
                  ? 'URL'
                  : a.type === 'postback'
                    ? 'Postback'
                    : 'Text',
            text: a.text || a.uri || '',
          })) || [],
      }
    : null;

  // -------------------- STATE --------------------
  const [itemName, setItemName] = useState<string>(extractedData?.itemName || '');
  const [channelId, setChannelId] = useState<string>(data?.channelId || '');
  const [getChannels, { data: channelData }] = useFilterChannelMutation();
  const [status, setStatus] = useState<'ACTIVE' | 'INACTIVE'>(data?.status || 'ACTIVE');
  const [updateTemplate] = useUpdateLineTemplateMutation();
  const { t } = useTranslate('translation');
  const navigate = useNavigate();
  const [actions, setActions] = useState<Action[]>(
    extractedData?.actions?.length
      ? extractedData.actions
      : [
          { type: 'Text', text: '' },
          { type: 'URL', text: '' },
          { type: 'Postback', text: '' },
        ]
  );
  const [expandedActions, setExpandedActions] = useState<number[]>([0]);

  // -------------------- PREFILL ON DATA CHANGE --------------------
  useEffect(() => {
    if (extractedData) {
      setItemName(extractedData.itemName);
      setActions(extractedData.actions);
    }
    if (data?.status) {
      setStatus(data.status);
    }
    if (data?.channelId) {
      setChannelId(data.channelId);
    }
  }, [data]);

  useEffect(() => {
    getChannels({});
  }, [getChannels]);

  // Filter for LINE channels
  const lineChannels = channelData?.list?.filter((ch: any) => ch.channelType === 'LINE') || [];

  // -------------------- HANDLERS --------------------
  const handleActionTypeChange = (index: number, newType: string) => {
    const newActions = [...actions];
    newActions[index].type = newType as Action['type'];
    newActions[index].text = '';
    setActions(newActions);
  };

  const handleActionTextChange = (index: number, text: string) => {
    const newActions = [...actions];
    newActions[index].text = text;
    setActions(newActions);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Construct updated object based on the existing one
    const updatedData = {
      ...data,
      status,
      components: {
        ...data.components,
        template: {
          ...data.components.template,
          title: itemName,
          ...(data.components.template.columns
            ? {
                columns: [
                  {
                    ...data.components.template.columns[0],
                    actions: actions.map((a) => ({
                      type: a.type === 'Text' ? 'message' : a.type === 'URL' ? 'uri' : 'postback',
                      text: a.text,
                      label: a.text?.slice(0, 20), // Ensure label is present
                      ...(a.type === 'URL' ? { uri: a.text } : {}),
                      ...(a.type === 'Postback' ? { data: a.text, label: a.text } : {}), // Adjust for postback?
                      // Simplified mapping based on existing logic plus label
                    })),
                  },
                  ...data.components.template.columns.slice(1),
                ],
              }
            : {
                actions: actions.map((a) => ({
                  type: a.type === 'Text' ? 'message' : a.type === 'URL' ? 'uri' : 'postback',
                  text: a.text,
                  label: a.text?.slice(0, 20),
                  ...(a.type === 'URL' ? { uri: a.text } : {}),
                })),
              }),
        },
      },
    };

    await updateTemplate({
      id: updatedData.id,
      updates: {
        channelType: 'LINE',
        channelId,
        name: itemName,
        ...updatedData,
      },
    })
      .unwrap()
      .then((res) => {
        toast.success(t('TEMPLATE_UPDATED_SUCCESSFULLY'));
        navigate(paths.setting.lineTemplate.root);
      })
      .catch((err) => {
        console.error('Error updating contact:', err);
        toast.error(t('TEMPLATE_UPDATION_FAILED'));
      });
  };

  const isSubmitDisabled =
    !itemName.trim() || actions.some((a) => !a.text.trim()) || isLoading || !channelId;
  const theme = useTheme();

  // -------------------- RENDER --------------------
  return (
    <Box
      sx={{
        backgroundColor: 'background.paper',
      }}
    >
      <Box sx={{ maxWidth: '1200px', margin: '0 auto', padding: '40px' }}>
        <form onSubmit={handleSubmit}>
          {/* Template Name */}
          <Box sx={{ marginBottom: '32px' }}>
            <TextField
              label={t('TEMPLATE_NAME')}
              placeholder={t('ENTER_TEMPLATE_NAME')}
              value={itemName}
              onChange={(e) => setItemName(e.target.value)}
              inputProps={{ maxLength: 100 }}
              fullWidth
              variant="outlined"
            />
          </Box>

          {/* Channel Selection */}
          <Box sx={{ marginBottom: '32px' }}>
            <FormControl fullWidth>
              <InputLabel>{t('SELECT_CHANNEL')}</InputLabel>
              <Select
                value={channelId}
                label={t('SELECT_CHANNEL')}
                onChange={(e) => setChannelId(e.target.value)}
              >
                {lineChannels.map((channel: any) => (
                  <MenuItem key={channel.id} value={channel.id}>
                    {channel.channelName}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>

          {/* Status Switch */}
          <Box sx={{ marginBottom: '32px' }}>
            <Typography
              sx={{
                fontSize: '15px',
                fontWeight: 500,
                color: 'text.primary',
                marginBottom: '12px',
              }}
            >
              {t('TEMPLATE_STATUS')}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Typography
                sx={{
                  fontSize: '14px',
                  color: status === 'INACTIVE' ? 'error.main' : 'text.disabled',
                  fontWeight: status === 'INACTIVE' ? 600 : 400,
                  transition: 'all 0.3s ease',
                }}
              >
                {t('INACTIVE')}
              </Typography>
              <FormControlLabel
                control={
                  <Switch
                    checked={status === 'ACTIVE'}
                    onChange={(e) => setStatus(e.target.checked ? 'ACTIVE' : 'INACTIVE')}
                    sx={{
                      '& .MuiSwitch-switchBase': {
                        transition: 'transform 0.3s ease',
                        '&.Mui-checked': {
                          color: '#4caf50',
                          '& + .MuiSwitch-track': {
                            backgroundColor: '#4caf50',
                            opacity: 1,
                          },
                        },
                      },
                      '& .MuiSwitch-track': {
                        backgroundColor: theme.palette.error.main,
                        opacity: 1,
                        transition: 'background-color 0.3s ease',
                      },
                    }}
                  />
                }
                label=""
                sx={{ m: 0 }}
              />
              <Typography
                sx={{
                  fontSize: '14px',
                  color: status === 'ACTIVE' ? 'success.main' : 'text.disabled',
                  fontWeight: status === 'ACTIVE' ? 600 : 400,
                  transition: 'all 0.3s ease',
                }}
              >
                {t('ACTIVE')}
              </Typography>
            </Box>
          </Box>

          {/* Actions */}
          <Box sx={{ marginBottom: '20px' }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                marginBottom: '10px',
                gap: '12px',
              }}
            >
              <Typography
                sx={{
                  width: '140px',
                  fontSize: '15px',
                  fontWeight: 500,
                  color: 'text.primary',
                }}
              >
                {t('ACTIONS')}
              </Typography>
            </Box>

            <Paper
              variant="outlined"
              sx={{
                borderRadius: '6px',
                overflow: 'hidden',
              }}
            >
              {actions.map((action, index) => {
                const isExpanded = expandedActions.includes(index);
                const maxLength = action.type === 'URL' ? 1000 : 300;
                const placeholder = action.type === 'URL' ? 'https://example.com' : t('ENTER_TEXT');
                const description =
                  action.type === 'URL'
                    ? t('ENTER_URL_TO_OPEN_WHEN_TAPPED')
                    : action.type === 'Postback'
                      ? t('ENTER_POSTBACK_DATA_SENT_WHEN_TAPPED')
                      : t('TEXT_SENT_WHEN_TAPPED');

                return (
                  <Box
                    key={index}
                    sx={{
                      borderBottom:
                        index < actions.length - 1 ? `1px solid ${theme.palette.divider}` : 'none',
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    {/* Header */}
                    <Box
                      onClick={() =>
                        setExpandedActions((prev) =>
                          prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
                        )
                      }
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: '10px 14px',
                        justifyContent: 'space-between',
                        backgroundColor: isExpanded ? 'action.hover' : 'background.paper',
                        cursor: 'pointer',
                        gap: '10px',
                        transition: 'background-color 0.2s',
                      }}
                    >
                      <Chip
                        label={String.fromCharCode(65 + index)}
                        color="primary"
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />

                      <IconButton
                        size="small"
                        sx={{
                          transform: isExpanded ? 'rotate(180deg)' : 'rotate(0deg)',
                          transition: 'transform 0.2s',
                          color: '#777',
                        }}
                      >
                        <Icon icon="mdi:chevron-down" width={24} height={24} />
                      </IconButton>
                    </Box>

                    {/* Expanded section */}
                    <Collapse in={isExpanded}>
                      <Box
                        sx={{
                          padding: '16px',
                          backgroundColor: 'background.paper',
                          borderTop: `1px solid ${theme.palette.divider}`,
                        }}
                      >
                        {/* Action Type */}
                        <FormControl fullWidth sx={{ marginBottom: '14px' }}>
                          <InputLabel>
                            {t('ACTION_TYPE_FOR_SECTION', { section: index + 1 })}
                          </InputLabel>
                          <Select
                            value={action.type}
                            onChange={(e) => handleActionTypeChange(index, e.target.value)}
                            label={t('ACTION_TYPE_FOR_SECTION', { section: index + 1 })}
                          >
                            <MenuItem value="Text">{t('TEXT')}</MenuItem>
                            <MenuItem value="URL">{t('URL')}</MenuItem>
                            <MenuItem value="Postback">{t('POSTBACK')}</MenuItem>
                          </Select>
                        </FormControl>

                        {/* Text / URL / Postback field */}
                        <Box>
                          <TextField
                            placeholder={placeholder}
                            value={action.text}
                            onChange={(e) => handleActionTextChange(index, e.target.value)}
                            inputProps={{ maxLength }}
                            multiline
                            rows={3}
                            fullWidth
                            variant="outlined"
                            helperText={`${action.text.length}/${maxLength}`}
                          />
                          <FormHelperText sx={{ fontSize: '12.5px', color: '#777', mt: 1 }}>
                            {description}
                          </FormHelperText>
                        </Box>
                      </Box>
                    </Collapse>
                  </Box>
                );
              })}
            </Paper>
          </Box>

          {/* Submit */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              padding: '20px 0',
            }}
          >
            <Button
              type="submit"
              disabled={isSubmitDisabled}
              variant="contained"
              size="large"
              sx={{
                padding: '12px 32px',
                fontSize: '16px',
                fontWeight: 500,
                color: 'white',
              }}
            >
              {isLoading ? t('LOADING') : t('UPDATE_TEMPLATE')}
            </Button>
          </Box>
        </form>
      </Box>
    </Box>
  );
}
