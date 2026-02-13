import type { FC, ChangeEvent } from 'react';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMemo, useState, useCallback } from 'react';

import Grid from '@mui/material/Grid2';
import {
  Box,
  Card,
  Paper,
  Alert,
  Stack,
  Button,
  useTheme,
  Typography,
  CardContent,
} from '@mui/material';

import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';
import { useChannelContext } from 'src/pages/channel/hooks';
import { ChannelStepLayout } from 'src/pages/channel/shared';

import { Form, Field } from 'src/components/hook-form';

// ==================== Types ====================
interface LiveChatFormData {
  websiteName: string;
  websiteDomin: string;
  widgetColor: string;
  welcomeTitle: string;
  welcomeTagline: string;
}

// ==================== Constants ====================
const DEFAULT_WIDGET_COLOR = '#2563eb';

const FORM_FIELDS = [
  { name: 'websiteName', required: true },
  { name: 'websiteDomin', required: true },
  { name: 'widgetColor', required: false },
  { name: 'welcomeTitle', required: true },
  { name: 'welcomeTagline', required: true },
];

const DEFAULT_VALUES: LiveChatFormData = {
  websiteName: '',
  websiteDomin: '',
  widgetColor: '',
  welcomeTitle: '',
  welcomeTagline: '',
};

// ==================== Component ====================
const LiveChatStep1: FC = () => {
  const { t } = useTranslate('translation');
  const theme = useTheme();
  const { state: channelState, handleLiveChatChannelDtls } = useChannelContext();

  const liveChatDetail = channelState.LiveChatDeatil || DEFAULT_VALUES;
  const [color, setColor] = useState<string>(liveChatDetail.widgetColor || DEFAULT_WIDGET_COLOR);

  const schema = useMemo(() => validationSchema(FORM_FIELDS, t), [t]);

  const methods = useForm<LiveChatFormData>({
    mode: 'all',
    resolver: zodResolver(schema),
    defaultValues: DEFAULT_VALUES,
    values: liveChatDetail,
  });

  const { handleSubmit, watch, setValue } = methods;

  const [websiteName, websiteDomin, welcomeTagline, welcomeTitle] = watch([
    'websiteName',
    'websiteDomin',
    'welcomeTagline',
    'welcomeTitle',
  ]);

  const isFormValid = useMemo(
    () => Boolean(websiteName && websiteDomin && welcomeTitle && welcomeTagline),
    [websiteName, websiteDomin, welcomeTitle, welcomeTagline]
  );

  const handleColorChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      const newColor = e.target.value || DEFAULT_WIDGET_COLOR;
      setColor(newColor);
      setValue('widgetColor', newColor);
    },
    [setValue]
  );

  const onSubmit = handleSubmit(async (data: any) => {
    handleLiveChatChannelDtls(data);
  });

  // ==================== Widget Preview ====================
  const WidgetPreview: FC = () => (
    <Paper
      elevation={2}
      sx={{
        p: 3,
        mt: 3,
        border: `1px solid ${theme.palette.divider}`,
        borderRadius: 2,
        backgroundColor: theme.palette.background.paper,
      }}
    >
      <Typography variant="h6" gutterBottom color="primary" fontWeight="600">
        {t('WIDGET_PREVIEW')}
      </Typography>

      <Box
        sx={{
          border: `2px solid ${color}20`,
          borderRadius: 3,
          p: 3,
          backgroundColor: `${color}08`,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Widget header */}
        <Box
          sx={{
            backgroundColor: color,
            color: 'white',
            p: 2,
            mx: -3,
            mt: -3,
            mb: 2,
            borderTopLeftRadius: 8,
            borderTopRightRadius: 8,
          }}
        >
          <Typography variant="subtitle1" fontWeight="600">
            {websiteName || t('YOUR_WEBSITE')}
          </Typography>
        </Box>

        <Box sx={{ mb: 3 }}>
          <Typography variant="h6" fontWeight="600" gutterBottom>
            {welcomeTitle || t('DEFAULT_WELCOME_TITLE')}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {welcomeTagline || t('DEFAULT_WELCOME_TAGLINE')}
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
          <Box
            sx={{
              flex: 1,
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: 2,
              p: 1.5,
              backgroundColor: theme.palette.background.default,
            }}
          >
            <Typography variant="body2" color="text.secondary">
              {t('TYPE_MESSAGE')}
            </Typography>
          </Box>
          <Button
            variant="contained"
            disableRipple
            disableElevation
            sx={{
              bgcolor: `${color} !important`,
              minWidth: 'auto',
              px: 2,
              cursor: 'default',
              '&:hover': { bgcolor: `${color} !important` },
            }}
          >
            <Typography variant="body2" fontWeight={600}>
              {t('SEND')}
            </Typography>
          </Button>
        </Box>
      </Box>
    </Paper>
  );

  return (
    <Form methods={methods} onSubmit={onSubmit}>
      <Stack spacing={4} sx={{ height: '100%' }}>
        <ChannelStepLayout
          title={t('LIVE_CHAT_SETUP')}
          subtitle={t('SETUP_LIVE_CHAT_DESCRIPTION')}
          isNextDisabled={!isFormValid}
        >
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Card elevation={2} sx={{ borderRadius: 3 }}>
                <CardContent sx={{ p: 4 }}>
                  <Typography variant="h6" fontWeight="600" gutterBottom>
                    {t('BASIC_SETTINGS')}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    {t('CONFIGURE_BASIC_SETTINGS')}
                  </Typography>

                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12 }}>
                      <Field.Text
                        name="websiteName"
                        label={t('WEB_NAME')}
                        InputLabelProps={{ shrink: true }}
                        placeholder={t('ENTER_WEBSITE_NAME')}
                        fullWidth
                      />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                      <Field.Text
                        name="websiteDomin"
                        label={t('WEB_DOMAIN')}
                        InputLabelProps={{ shrink: true }}
                        placeholder={t('ENTER_WEBSITE_DOMAIN')}
                        fullWidth
                      />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                      <Box sx={{ mb: 2 }}>
                        <Typography variant="subtitle2" gutterBottom>
                          {t('WIDGET_COLOR')}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {t('CHOOSE_WIDGET_COLOR')}
                        </Typography>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Field.Text
                          name="widgetColor"
                          type="color"
                          value={color}
                          onChange={handleColorChange}
                          slotProps={{
                            input: {
                              sx: {
                                width: 60,
                                height: 60,
                                p: 0,
                                borderRadius: 2,
                                overflow: 'hidden',
                                '& input': {
                                  width: 60,
                                  height: 60,
                                  cursor: 'pointer',
                                  p: 0,
                                  border: 'none',
                                  outline: 0,
                                  m: 0,
                                },
                              },
                            },
                          }}
                        />
                        <Box>
                          <Typography variant="body2" fontWeight="500">
                            {color.toUpperCase()}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {t('SELECTED_COLOR')}
                          </Typography>
                        </Box>
                      </Box>
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                      <Field.Text
                        name="welcomeTitle"
                        label={t('WELL_HEADING')}
                        InputLabelProps={{ shrink: true }}
                        placeholder={t('ENTER_WELCOME_TITLE')}
                        fullWidth
                      />
                    </Grid>

                    <Grid size={{ xs: 12 }}>
                      <Field.Text
                        name="welcomeTagline"
                        label={t('WELL_TAGLINE')}
                        InputLabelProps={{ shrink: true }}
                        placeholder={t('ENTER_WELCOME_TAGLINE')}
                        fullWidth
                        multiline
                        rows={3}
                      />
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>

            {/* Preview Section */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Card elevation={2} sx={{ borderRadius: 3, height: 'fit-content' }}>
                <CardContent sx={{ p: 4 }}>
                  <WidgetPreview />

                  <Alert
                    severity="info"
                    sx={{
                      mt: 3,
                      borderRadius: 2,
                      '& .MuiAlert-message': { width: '100%' },
                    }}
                  >
                    <Typography variant="body2">
                      <strong>{t('TIP')}:</strong> {t('LIVE_CHAT_TIP')}
                    </Typography>
                  </Alert>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </ChannelStepLayout>
      </Stack>
    </Form>
  );
};

export default LiveChatStep1;
