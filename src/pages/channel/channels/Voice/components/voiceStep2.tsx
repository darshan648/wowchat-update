import { Box, Stack, Typography, Grid2 as Grid } from '@mui/material';

import { useTranslate } from 'src/locales';
import { AuthLoader } from 'src/pages/auth/shared';
import { ChannelStepLayout } from 'src/pages/channel/shared';
import { MultiSelectAutocomplete } from 'src/pages/tickets/components/custom-multiSelect';

import { Form, Field } from 'src/components/hook-form';

import { useVoiceStep2 } from '../hooks';

export default function VoiceStep2() {
  const { t } = useTranslate('translation');

  const {
    methods,
    assigneeList,
    assignedId,
    didNum,
    isLoading,
    isNextDisabled,
    setValue,
    onSubmit,
    handleChange,
  } = useVoiceStep2();

  const {
    _recordList,
    searchValue,
    isFetching,
    open: openList,
    listScrollHandler,
    searchValueHandler,
    openListHandler,
    closeListHandler,
  } = assigneeList;

  return (
    <>
      {isLoading && <AuthLoader />}

      <Stack spacing={4} sx={{ height: '100%' }}>
        <Form methods={methods} onSubmit={onSubmit}>
          <ChannelStepLayout
            title={t('VOICE_CALL_CONFIGURATION')}
            subtitle={t('CONFIGURE_DID_TYPE_AND_ASSIGNMENTS')}
            isNextDisabled={isNextDisabled}
          >
            {/* Form Fields */}
            <Grid container spacing={4}>
              <Grid size={{ xs: 12, md: 12 }}>
                <Field.Text
                  name="didNum"
                  label={t('DID_NUMBER')}
                  InputLabelProps={{ shrink: true }}
                  placeholder={t('ENTER_DID_NUMBER')}
                  onChange={(event: any) => {
                    const value = event?.target?.value || '';

                    setValue('didNum', value, { shouldValidate: true });
                    handleChange({ value, fieldName: 'didNum' });
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 12 }}>
                <MultiSelectAutocomplete
                  name="assignUsers"
                  label={t('ASSIGNED_TO')}
                  placeholder={`+ ${t('ADD_RECIPIENTS')}`}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  options={_recordList}
                  searchValue={searchValue}
                  listScrollHandler={listScrollHandler}
                  searchValueHandler={searchValueHandler}
                  open={openList}
                  openListHandler={openListHandler}
                  closeListHandler={closeListHandler}
                  isFetching={isFetching}
                />
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ mt: 1, display: 'block' }}
                >
                  {t('ASSIGN_USERS_OR_TEAMS_TO_HANDLE_VOICE_CALLS')}
                </Typography>
              </Grid>
            </Grid>

            {/* Selected Values Summary */}
            {(didNum || assignedId?.length > 0) && (
              <Box sx={{ mt: 3, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="subtitle2" fontWeight="500" gutterBottom>
                  {t('SELECTED_CONFIGURATION')}:
                </Typography>
                <Stack direction="row" spacing={4} flexWrap="wrap">
                  {didNum && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        {t('DID_NUMBER')}:
                      </Typography>
                      <Typography variant="body2" fontWeight="500">
                        {didNum}
                      </Typography>
                    </Box>
                  )}
                  {assignedId?.length > 0 && (
                    <Box>
                      <Typography variant="caption" color="text.secondary">
                        {t('ASSIGNED_USERS')}:
                      </Typography>
                      <Typography variant="body2" fontWeight="500">
                        {assignedId.length} {t('SELECTED')}
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </Box>
            )}
          </ChannelStepLayout>
        </Form>
      </Stack>
    </>
  );
}
