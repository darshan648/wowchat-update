import { useState, useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller, useFormContext } from 'react-hook-form';

import Button from '@mui/material/Button';
import { useTheme } from '@mui/material/styles';
import { Box, Card, Stack, MenuItem, TextField, Typography, Autocomplete } from '@mui/material';

import { paths } from 'src/routes/paths';
import { useRouter } from 'src/routes/hooks';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { useFilterChannelMutation } from 'src/pages/channel/slice/channelApi';

import { Form, Field } from 'src/components/hook-form';

import { useCampaignContext } from '../hooks';

export function CreateChannel() {
  const [filterChannel] = useFilterChannelMutation();
  const { onChangeStep, setField, state: campaignState } = useCampaignContext();

  const { channel, name, campaignType } = campaignState.campaignform || {
    channel: '',
    name: '',
    campaignType: '',
  };

  const theme = useTheme();
  const router = useRouter();
  const { t } = useTranslate('translation');

  const [channelList, setChannelList] = useState<any>([]);

  const fldList = [
    { name: 'campaignName', required: true },
    { name: 'campaignType', required: true },
    { name: 'channel', required: true },
  ];

  const CampaignSchema = validationSchema(fldList, t);

  type CampaignField = {
    campaignName: string;
    campaignType: 'LINE' | 'WHATSAPP' | '';
    channel: string;
  };

  const defaultValues: CampaignField = {
    campaignName: '',
    campaignType: '',
    channel: '',
  };

  const methods = useForm<CampaignField>({
    mode: 'all',
    resolver: zodResolver(CampaignSchema),
    defaultValues,
    values: {
      campaignName: name,
      campaignType: (campaignType as 'LINE' | 'WHATSAPP' | '') || '',
      channel,
    },
  });

  const { reset, handleSubmit, watch, setValue } = methods;
  const [watchType, watchChannel, watchName] = watch(['campaignType', 'channel', 'campaignName']);

  // Submit handler
  const onSubmit = handleSubmit(async (data) => {
    setField('campaignform', {
      ...data,
      name: data.campaignName,
      channel: data.channel || '',
      campaignType: data.campaignType || '',
    });
    reset();
  });

  // Fetch channels when campaign type changes
  useEffect(() => {
    if (!watchType) return;

    const filter = {
      filters: [{ fieldname: 'channelType', search: watchType }],
      globalSearch: '',
      limit: 20,
      page: 1,
    };

    filterChannel(filter)
      .unwrap()
      .then((res) => {
        setChannelList(res.list);
        const currentChannel = methods.getValues('channel');
        const isExist = res.list.find((item: any) => item.id === currentChannel);

        if (!isExist) {
          setValue('channel', ''); // reset channel when type changes
        }
      })
      .catch(() => {});
  }, [watchType]);

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto' }}>
      <Form methods={methods} onSubmit={onSubmit}>
        <Stack spacing={4}>
          {/* Campaign Details */}
          <Card sx={{ p: 3, borderRadius: 2, border: `1px solid ${theme.palette.divider}` }}>
            <Stack spacing={2}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    backgroundColor: theme.palette.primary.main,
                  }}
                />
                {t('CAMPAIGN_DETAILS')}
              </Typography>

              {/* Campaign Name */}
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  {t('CAMPAIGN_NAME')} *
                </Typography>
                <Field.Text
                  name="campaignName"
                  placeholder={t('ENTER_CAMPAIGN_NAME')}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      borderRadius: 2,
                      backgroundColor: theme.palette.background.paper,
                    },
                  }}
                />
              </Box>

              {/* Campaign Type */}
              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  {t('CAMPAIGN_TYPE')} *
                </Typography>
                <Controller
                  name="campaignType"
                  control={methods.control}
                  render={({ field, fieldState: { error } }) => (
                    <TextField
                      select
                      fullWidth
                      {...field}
                      value={field.value || ''} // ensure controlled value
                      label={t('SELECT_CAMPAIGN_TYPE')} // better UX than placeholder for selects
                      error={!!error}
                      helperText={error?.message}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          borderRadius: 2,
                          backgroundColor: theme.palette.background.paper,
                        },
                      }}
                    >
                      <MenuItem value="" disabled>
                        {t('SELECT_CAMPAIGN_TYPE')}
                      </MenuItem>
                      <MenuItem value="LINE">{t('LINE')}</MenuItem>
                      <MenuItem value="WHATSAPP">{t('WHATSAPP')}</MenuItem>
                    </TextField>
                  )}
                />
              </Box>
            </Stack>
          </Card>

          {/* Channel Selection */}
          <Card sx={{ p: 3, borderRadius: 2, border: `1px solid ${theme.palette.divider}` }}>
            <Stack spacing={2}>
              <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    backgroundColor: theme.palette.primary.main,
                  }}
                />
                {t('CHANNEL_SELECTION')}
              </Typography>

              <Box>
                <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600 }}>
                  {t('SELECT_CHANNEL')} *
                </Typography>
                <ChannelAutoComplete name="channel" options={channelList} t={t} />
              </Box>
            </Stack>
          </Card>
        </Stack>

        {/* Action Buttons */}
        <Box
          sx={{
            display: 'flex',
            gap: 2,
            justifyContent: 'flex-end',
            mt: 6,
            pt: 3,
            borderTop: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Button
            variant="contained"
            color="inherit"
            onClick={() => router.push(paths.campaign.root)}
            sx={{ borderRadius: 2, px: 4, py: 1 }}
          >
            {t('CANCEL')}
          </Button>
          <Button
            variant="contained"
            type="submit"
            disabled={!watchName || !watchChannel || !watchType}
            onClick={() => onChangeStep('next')}
            sx={{
              borderRadius: 2,
              px: 4,
              py: 1,
              background: `linear-gradient(45deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
              '&:hover': {
                transform: 'translateY(-1px)',
                boxShadow: theme.shadows[8],
              },
              transition: 'all 0.3s ease',
            }}
          >
            {t('CONTINUE')}
          </Button>
        </Box>
      </Form>
    </Box>
  );
}

const ChannelAutoComplete = ({ name, options, t = () => {} }: any) => {
  const { control, setValue, trigger } = useFormContext();

  const getOptionLabel = (option: any) =>
    `${option.channelName} (${option?.WhatsAppConfig?.[0]?.phoneNumber || ''})`;

  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Autocomplete
          options={options}
          getOptionLabel={(option) => getOptionLabel(option) || ''}
          value={options.find((opt: any) => opt.id === field.value) || null}
          onChange={(_, selectedOption) => {
            field.onChange(selectedOption ? selectedOption.id : null);
            setValue(name, selectedOption ? selectedOption.id : '');
            trigger?.(name);
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              placeholder={t('SELECT_CHANNEL')}
              error={!!error}
              helperText={error?.message}
            />
          )}
        />
      )}
    />
  );
};
