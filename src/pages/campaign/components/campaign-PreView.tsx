import type { RootState } from 'src/redux/store';

import dayjs from 'dayjs';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import React, { useMemo, useState, useEffect, useCallback } from 'react';

import Box from '@mui/material/Box';
import Grid from '@mui/material/Grid2';
import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';
import { Card, Paper, alpha, Typography } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { extractTemplateData } from 'src/pages/chat/components/shared/dialogs/select-template';
import VariableSelectorCard from 'src/pages/chat/components/shared/misc/variable-selector-card';

import { toast } from 'src/components/snackbar';
import { Iconify } from 'src/components/iconify';
import { Form, Field } from 'src/components/hook-form';
import LineTemplates from 'src/components/tamplates/line-template-preview';
import WhatsAppTemplatePreview from 'src/components/tamplates/media-with-link';

import { IPhoneFrame } from './IPhoneFrame';
import { useCampaignContext } from '../hooks';
import {
  useAddCampaignMutation,
  useUpdateCampaignMutation,
  useTriggerCampaignMutation,
} from '../slice/campaignApi';

type CampaignFields = {
  body: string[];
  header: string[];
  buttons: string[];
};

export function CampaignPreView() {
  const router = useRouter();
  const theme = useTheme();
  const { onChangeStep, state: checkoutState, onDateSelect, setField } = useCampaignContext();
  const { t } = useTranslate('translation');
  const loginApiData = useAppSelector((state: RootState) => state.auth.loginApiData);

  const [createCampaign, { isLoading: isCreating }] = useAddCampaignMutation();
  const [updateCampaign, { isLoading: isUpdating }] = useUpdateCampaignMutation();
  const [triggerCampaign] = useTriggerCampaignMutation();

  const [isLoading, setIsLoading] = useState(false);

  const [selectedDateTime, setSelectedDateTime] = useState<any>(
    checkoutState.campaignDate ? dayjs(checkoutState.campaignDate) : null
  );
  const [scheduleType, setScheduleType] = useState(checkoutState?.campaignType || 'now');
  const [sendDisable, setSendDisable] = useState(false);

  const channelType =
    checkoutState?.campaignform?.campaignType && checkoutState?.campaignform?.campaignType
      ? checkoutState?.campaignform?.campaignType
      : 'whatsapp'; // default fallback

  // ------------------ Form Validation ------------------
  const fldList = [{ name: 'date', required: scheduleType === 'later' }];
  const CampaignSchema = validationSchema(fldList, t);
  type CampaignField = { date: Date | null };
  const defaultValues: CampaignField = { date: null };

  const methods = useForm<CampaignField>({
    mode: 'all',
    resolver: zodResolver(CampaignSchema),
    defaultValues,
    values: {
      date: checkoutState.campaignDate ? checkoutState.campaignDate : null,
    },
  });

  const { handleSubmit, setValue } = methods;

  // ------------------ Template Variables ------------------
  const { headerVariables, bodyVariables, buttonVariables } = extractTemplateData(
    channelType === 'WHATSAPP' ? checkoutState?.selectedTemplate?.components || [] : []
  );

  const contactFields = {
    firstName: 'firstName',
    lastName: 'lastName',
    email: 'email',
    phone: 'phone',
    address: 'address',
    pincode: 'pincode',
    city: 'city',
    country: 'country',
  };

  function flattenCampaignFields(newdata: CampaignFields): Record<number, string> {
    const merged = [
      ...(newdata?.body || []),
      ...(newdata?.header || []),
      ...(newdata?.buttons || []),
    ];
    const result: Record<number, string> = {};
    merged.forEach((value, index) => {
      result[index] = Object.keys(contactFields).includes(value) ? value : 'customField';
    });
    return result;
  }

  function flattenCampaignFieldsVal(newdata: CampaignFields): Record<number, string> {
    const merged = [
      ...(newdata?.body || []),
      ...(newdata?.header || []),
      ...(newdata?.buttons || []),
    ];
    const result: Record<number, string> = {};
    merged.forEach((value, index) => {
      result[index] = value;
    });
    return result;
  }

  function flattenCustomCampaignFields(newdata: CampaignFields): Record<number, string> {
    const merged = [
      ...(newdata?.body || []),
      ...(newdata?.header || []),
      ...(newdata?.buttons || []),
    ];
    const result: Record<number, string> = {};
    merged.forEach((value, index) => {
      if (!Object.keys(contactFields).includes(value)) {
        result[index] = value;
      }
    });
    return result;
  }

  const [selectedVariables, setSelectedVariables] = useState<{ [key: number]: string }>(
    flattenCampaignFields(checkoutState.templateVariables) ?? {}
  );
  const [selectedContactValues, setSelectedContactValues] = useState<{ [key: number]: string }>(
    flattenCampaignFieldsVal(checkoutState.templateVariables) ?? {}
  );
  const [customFieldInputs, setCustomFieldInputs] = useState<{ [key: number]: string }>(
    flattenCustomCampaignFields(checkoutState.templateVariables) ?? {}
  );

  const handleVariableChange = (index: number, event: any) => {
    const selectedKey = event.target.value;
    setSelectedVariables((prev) => ({ ...prev, [index]: selectedKey }));
    setSelectedContactValues((prev) => ({
      ...prev,
      [index]: selectedKey === 'customField' ? '' : selectedKey,
    }));
  };

  const handleCustomFieldInputChange = (index: number, value: string) => {
    setCustomFieldInputs((prev) => ({ ...prev, [index]: value }));
    setSelectedContactValues((prev) => ({ ...prev, [index]: value }));
  };

  const memoizedSelectedContactKey = useMemo(() => {
    const headerVars: (string | { customField: string })[] = [];
    const bodyVars: (string | { customField: string })[] = [];
    const buttonVars: (string | { customField: string })[] = [];

    Object.entries(selectedContactValues).forEach(([index, value]) => {
      const numIndex = Number(index);
      const variableName = selectedVariables[numIndex];
      if (!variableName) return;
      const entry = variableName === 'customField' ? value : variableName;
      if (numIndex < headerVariables.length) headerVars.push(entry);
      else if (numIndex < headerVariables.length + bodyVariables.length) bodyVars.push(entry);
      else buttonVars.push(entry);
    });

    return { header: headerVars, body: bodyVars, buttons: buttonVars };
  }, [selectedContactValues, selectedVariables, headerVariables.length, bodyVariables.length]);

  useEffect(() => {
    setField('templateVariables', memoizedSelectedContactKey);
  }, [memoizedSelectedContactKey]);

  useEffect(() => {
    const totalRequired = headerVariables.length + bodyVariables.length + buttonVariables.length;
    const filled = Object.values(selectedContactValues).filter((v) => v?.trim() !== '').length;
    setSendDisable(filled !== totalRequired);
  }, [selectedContactValues, headerVariables, bodyVariables, buttonVariables]);

  // ------------------ Date Change ------------------
  const handleDateTimeChange = (dateTime: any) => {
    setSelectedDateTime(dateTime);
    setValue('date', dateTime);
    if (onDateSelect) onDateSelect(dateTime);
  };

  // ------------------ Submit Logic ------------------

  const createCampaignFunc = useCallback(
    async (formData: any) => {
      setIsLoading(true); // ✅ Start loader
      try {
        let response;

        if (checkoutState.isEdit) {
          response = await updateCampaign({
            ...formData,
            id: checkoutState.campaignId,
          }).unwrap();
        } else {
          response = await createCampaign(formData).unwrap();
        }

        const campaignId = response?.data?.id;

        if (campaignId && checkoutState.campaignType === 'now') {
          await triggerCampaign(campaignId);
        }

        toast.success(
          t(
            checkoutState.isEdit ? 'CAMPAIGN_UPDATED_SUCCESSFULLY' : 'CAMPAIGN_CREATED_SUCCESSFULLY'
          )
        );

        router.replace(paths.campaign.root);
        return true;
      } catch (err: any) {
        toast.error(err?.data?.message || 'Something went wrong');
        router.replace(paths.campaign.root);
        return false;
      } finally {
        setIsLoading(false); // ✅ Stop loader (always)
      }
    },
    [router, t, checkoutState, updateCampaign, createCampaign, triggerCampaign]
  );

  const onSubmit = handleSubmit(async () => {
    const selectAllActive = !!checkoutState.selectAllFilter.active;

    const audienceFilter = {
      selectAll: selectAllActive,
      filters: checkoutState.currentTableFilter.filters,
      globalSearch: checkoutState.currentTableFilter.globalSearch,
      filterType: checkoutState.selectAllFilter.filterType,
      ...(selectAllActive &&
        checkoutState.selectAllFilter.filterType === 'not in' && {
          excludeIds: checkoutState.selectAllFilter.ids,
        }),
    };

    const formData = {
      title: checkoutState.campaignform.name || '',
      templateVariables: channelType === 'WHATSAPP' ? checkoutState.templateVariables : {},
      message: '',
      ...(channelType === 'WHATSAPP' ? { templateId: checkoutState.selectedTemplate.id } : {}),
      ...(channelType === 'LINE' ? { templateId: checkoutState.selectedTemplate.id } : {}),
      channelId: checkoutState.campaignform.channel,
      channelType,
      scheduledAt: checkoutState.campaignDate,
      userId: loginApiData && 'id' in loginApiData ? loginApiData.id : '',
      senderId: loginApiData && 'id' in loginApiData ? loginApiData.id : '',
      audienceFilter,
      ...(!selectAllActive &&
        checkoutState.selectAllFilter.filterType === 'in' && {
          audience: checkoutState.selectAllFilter.ids,
        }),
      campaignType: checkoutState.campaignDate ? 'scheduled' : 'now',
    };

    await createCampaignFunc(formData);
  });

  const now = dayjs();

  // ------------------ UI ------------------
  return (
    <Box sx={{ py: 1 }}>
      <Form methods={methods} onSubmit={onSubmit}>
        <Grid container spacing={4}>
          {/* LEFT SIDE - Schedule Settings */}
          <Grid size={{ xs: 12, md: 5 }}>
            <Card sx={{ p: 4, borderRadius: 3, height: '100%' }}>
              <Typography variant="h5" sx={{ mb: 4, fontWeight: 700 }}>
                {t('SCHEDULE_SETTINGS')}
              </Typography>

              <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle1" sx={{ mb: 3, fontWeight: 600 }}>
                  {t('SEND_OPTION')}
                </Typography>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  {[
                    { value: 'now', label: t('SEND_NOW'), icon: 'solar:plain-2-bold' },
                    { value: 'later', label: t('SEND_LATER'), icon: 'solar:clock-circle-bold' },
                  ].map((option) => (
                    <Paper
                      key={option.value}
                      onClick={() => {
                        setScheduleType(option.value);
                        setField('campaignType', option.value);
                      }}
                      sx={{
                        flex: 1,
                        p: 1.5,
                        borderRadius: 3,
                        cursor: 'pointer',
                        border: `2px solid ${
                          scheduleType === option.value
                            ? theme.palette.primary.main
                            : theme.palette.divider
                        }`,
                      }}
                    >
                      <Typography
                        variant="subtitle1"
                        fontWeight={600}
                        textAlign="center"
                        color={
                          scheduleType === option.value
                            ? theme.palette.primary.main
                            : 'text.primary'
                        }
                      >
                        {option.label}
                      </Typography>
                    </Paper>
                  ))}
                </Box>
              </Box>

              {scheduleType === 'later' && (
                <Box sx={{ mb: 4 }}>
                  <Typography variant="subtitle1" sx={{ mb: 2, fontWeight: 600 }}>
                    {t('SCHEDULE_DATE_TIME')}
                  </Typography>
                  <Field.MobileDateTimePicker
                    t={t}
                    ampm
                    value={selectedDateTime || null}
                    name="date"
                    onChange={handleDateTimeChange}
                    minDateTime={now}
                    sx={{ width: '100%' }}
                  />
                </Box>
              )}

              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                }}
              >
                {/* Campaign Name */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: theme.palette.background.paper,
                    border: '1px solid',
                    borderColor: alpha(theme.palette.divider, 0.3),
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    {/* Icon */}
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: theme.palette.primary.main,
                        mt: 0.75,
                        flexShrink: 0,
                      }}
                    />

                    {/* Content */}
                    <Box sx={{ flex: 1 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontWeight={500}
                        sx={{ mb: 0.5 }}
                      >
                        {t('CAMPAIGN_NAME')}
                      </Typography>
                      <Typography variant="h6" fontWeight={600} color="text.primary">
                        {checkoutState.campaignform?.name || 'Not specified'}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                {/* Template */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: theme.palette.background.paper,
                    border: '1px solid',
                    borderColor: alpha(theme.palette.divider, 0.3),
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    {/* Icon */}
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: theme.palette.info.main,
                        mt: 0.75,
                        flexShrink: 0,
                      }}
                    />

                    {/* Content */}
                    <Box sx={{ flex: 1 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontWeight={500}
                        sx={{ mb: 0.5 }}
                      >
                        {t('TEMPLATE')}
                      </Typography>
                      <Typography variant="h6" fontWeight={600} color="text.primary">
                        {checkoutState.selectedTemplate?.name ||
                          checkoutState.selectedTemplate?.components?.template?.title ||
                          'No template selected'}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                {/* Schedule */}
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    backgroundColor: theme.palette.background.paper,
                    border: '1px solid',
                    borderColor: alpha(theme.palette.divider, 0.3),
                    boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
                    transition: 'all 0.2s ease-in-out',
                    '&:hover': {
                      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
                      transform: 'translateY(-1px)',
                    },
                  }}
                >
                  <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                    {/* Icon */}
                    <Box
                      sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: theme.palette.text.primary,
                        mt: 0.75,
                        flexShrink: 0,
                      }}
                    />

                    {/* Content */}
                    <Box sx={{ flex: 1 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        fontWeight={500}
                        sx={{ mb: 0.5 }}
                      >
                        {t('SCHEDULE')}
                      </Typography>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                        {scheduleType === 'now' ? (
                          <>
                            <Box
                              sx={{
                                width: 8,
                                height: 8,
                                borderRadius: '50%',
                                backgroundColor: theme.palette.success.main,
                                animation: 'pulse 2s infinite',
                              }}
                            />
                            <Typography variant="h6" fontWeight={600} color="text.primary">
                              {t('SEND_IMMEDIATELY')}
                            </Typography>
                          </>
                        ) : (
                          <Typography variant="h6" fontWeight={600} color="text.primary">
                            {dayjs(selectedDateTime).format('MMM D, YYYY [at] h:mm A')}
                          </Typography>
                        )}
                      </Box>
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Card>
          </Grid>

          {/* RIGHT SIDE - Channel Preview */}
          <Grid size={{ xs: 12, md: 7 }}>
            <Card sx={{ p: 4, borderRadius: 3, height: '100%' }}>
              <Typography variant="h5" sx={{ mb: 4, fontWeight: 700 }}>
                {t('MESSAGE_PREVIEW')}
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent:
                    (headerVariables?.length || bodyVariables?.length || buttonVariables?.length) >
                    0
                      ? 'center'
                      : 'end',
                  alignItems: 'flex-start',
                  gap: 4,
                }}
              >
                {/* Variables Section */}
                {(headerVariables?.length || bodyVariables?.length || buttonVariables?.length) >
                  0 && (
                  <Box sx={{ width: '45%' }}>
                    <Typography
                      variant="subtitle1"
                      sx={{ mb: 3, fontWeight: 600, color: 'text.primary' }}
                    >
                      {t('TEMPLATE_VARIABLES')}
                    </Typography>
                    <VariableSelectorCard
                      headerVariables={headerVariables}
                      bodyVariables={bodyVariables}
                      buttonVariables={buttonVariables}
                      participants={{ contact: contactFields }}
                      selectedVariables={selectedVariables}
                      handleVariableChange={handleVariableChange}
                      customFieldInputs={customFieldInputs}
                      handleCustomFieldInputChange={handleCustomFieldInputChange}
                    />
                  </Box>
                )}

                {/* iPhone Frame with Template */}
                <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <IPhoneFrame channelType={channelType}>
                    {/* Channel Conditional Rendering */}
                    {channelType === 'WHATSAPP' && (
                      <WhatsAppTemplatePreview
                        templates={[checkoutState.selectedTemplate]}
                        selectedVariables={selectedContactValues}
                      />
                    )}

                    {channelType === 'LINE' && (
                      <LineTemplates templates={checkoutState.selectedTemplate} />
                    )}

                    {!channelType && (
                      <Typography
                        color="text.secondary"
                        align="center"
                        sx={{ mt: 4, fontStyle: 'italic' }}
                      >
                        {t('SELECT_CHANNEL_TYPE_TO_PREVIEW')}
                      </Typography>
                    )}
                  </IPhoneFrame>
                  <Typography variant="caption" sx={{ mt: 2, color: 'text.secondary' }}>
                    {channelType === 'WHATSAPP' ? t('WHATSAPP_PREVIEW') : t('LINE_PREVIEW')}
                  </Typography>
                </Box>
              </Box>
            </Card>
          </Grid>
        </Grid>

        {/* ACTION BUTTONS */}
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            justifyContent: 'flex-end',
            mt: 6,
            p: 3,
            borderRadius: 3,
            backgroundColor: theme.palette.background.paper,
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Button
            variant="outlined"
            color="inherit"
            onClick={() => onChangeStep('back')}
            startIcon={<Iconify icon="mdi:arrow-left" />}
          >
            {t('BACK')}
          </Button>

          <Button
            variant="contained"
            type="submit"
            disabled={sendDisable || isCreating || isUpdating || isLoading}
            startIcon={
              isCreating || isUpdating || isLoading ? (
                <Iconify icon="eos-icons:loading" />
              ) : (
                <Iconify icon={checkoutState.isEdit ? 'mdi:pencil' : 'mdi:rocket'} />
              )
            }
          >
            {isCreating || isLoading
              ? t('PROCESSING')
              : checkoutState.isEdit
                ? t('UPDATE_CAMPAIGN')
                : t('LAUNCH_CAMPAIGN')}
          </Button>
        </Box>
      </Form>
    </Box>
  );
}
