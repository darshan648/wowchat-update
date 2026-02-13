import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import LinearProgress from '@mui/material/LinearProgress';

import { Iconify } from 'src/components/iconify';
import { TableCustom } from 'src/components/table';
import { RightDrawer } from 'src/components/right-drawer/RightDrawer';

import { useCallLogList } from '../hooks/use-call-log-list';

// ----------------------------------------------------------------------

function CallLogListView() {
  const {
    listManager,
    tableConfig,
    allTableColumns,
    recording,
    isSyncing,
    navigation,
    handlers,
    t,
  } = useCallLogList();

  return (
    <>
      <TableCustom
        columns={allTableColumns}
        data={listManager.data}
        isActionButton={['export']}
        isSelectRowPremission={false}
        selectRowPremission={false}
        onExportContact={handlers.handleExportFile}
        actionButton={t('SYNC_CALL')}
        actionButtonHandler={handlers.handleSyncCallLogsData}
        editHref={navigation.editHref}
        isShowCreateBtn={false}
        isToolbarVisible
        {...tableConfig}
        playCallRecording={recording.handleCallRecording}
        currentlyPlayingId={recording.currentlyPlayingId}
        isDisableSync={isSyncing}
        moduleName="call"
        contactDetailHref={navigation.contactDetailHref}
        accountDetailHref={navigation.accountDetailHref}
        refreshing={false}
        refreshPage={handlers.handleRefreshPage}
      />

      {/* Call Recording Drawer */}
      <RightDrawer
        open={recording.recordingModalOpen}
        onClose={recording.handleCloseModal}
        title={t('CALL_RECORDING')}
        ariaLabelledby="call-recording-title"
        actions={
          <>
            <Button
              onClick={recording.handleDownload}
              variant="contained"
              startIcon={<Iconify icon="solar:download-bold" />}
              disabled={!recording.audioUrl || recording.isRecordingLoading}
            >
              {t('DOWNLOAD')}
            </Button>
            <Button onClick={recording.handleCloseModal} variant="outlined">
              {t('CLOSE')}
            </Button>
          </>
        }
      >
        {recording.currentRecording && (
          <Stack spacing={3}>
            {/* Audio Player */}
            {recording.isRecordingLoading ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <LinearProgress sx={{ mb: 2 }} />
                <Typography variant="body2" color="text.secondary">
                  {t('LOADING_RECORDING')}...
                </Typography>
              </Box>
            ) : recording.audioUrl ? (
              <audio controls>
                <source src={recording.audioUrl} type="audio/wav" />
                Your browser does not support the audio element.
              </audio>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body2" color="error">
                  {t('FAILED_TO_LOAD_RECORDING')}
                </Typography>
              </Box>
            )}
          </Stack>
        )}
      </RightDrawer>
    </>
  );
}

export default CallLogListView;
