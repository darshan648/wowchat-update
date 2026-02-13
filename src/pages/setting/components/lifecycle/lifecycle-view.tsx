import React from 'react';

import {
  Box,
  Grid,
  Paper,
  Stack,
  Button,
  Container,
  Typography,
  CircularProgress,
} from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { useDragDrop } from './hooks/use-drag-drop';
import StageSection from './sections/stage-section';
import HeaderSection from './sections/header-section';
import { LifecycleStageType } from './types/lifecycle.types';
import { useLifecycleManager } from './hooks/use-lifecycle-manager';
import { useLifecycleDialogs } from './hooks/use-lifecycle-dialogs';
import { DeleteDialog, ToggleDialog } from './components/confirmation-dialogs';

/**
 * Main view component for managing lifecycle stages
 */
const LifecycleView: React.FC = () => {
  const { t } = useTranslate('translation');

  // Business logic hooks
  const {
    showLifecycleStages,
    activeStages,
    lostStages,
    hasChanges,
    isLoading,
    isDeleting,
    updateStage,
    setAsDefault,
    addStage,
    handleDeleteStage,
    confirmDeleteStage,
    handleSaveChanges,
    handleCancelChanges,
    toggleLifecycleStages,
    handleStageChange,
    stages,
    setStages,
  } = useLifecycleManager();

  // Dialog state hooks
  const {
    deleteDialogOpen,
    stageToDelete,
    openDeleteDialog,
    closeDeleteDialog,
    toggleDialogOpen,
    pendingToggleValue,
    openToggleDialog,
    closeToggleDialog,
  } = useLifecycleDialogs();

  // Drag and drop hooks
  const { handleDragStart, handleDragOver, handleDrop } = useDragDrop(
    stages,
    setStages,
    handleStageChange
  );

  // Handle delete with dialog confirmation
  const onDeleteStage = async (id: string) => {
    const result = await handleDeleteStage(id);
    if (result.requiresConfirmation) {
      openDeleteDialog(id);
    }
  };

  // Confirm delete from dialog
  const onConfirmDelete = async () => {
    if (stageToDelete) {
      await confirmDeleteStage(stageToDelete);
      closeDeleteDialog();
    }
  };

  // Handle toggle with dialog confirmation
  const onToggleLifecycleStages = (e: React.ChangeEvent<HTMLInputElement>) => {
    openToggleDialog(e.target.checked);
  };

  // Confirm toggle from dialog
  const onConfirmToggle = async () => {
    if (pendingToggleValue !== null) {
      await toggleLifecycleStages(pendingToggleValue);
      closeToggleDialog();
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Container maxWidth="xl">
        <HeaderSection
          showLifecycleStages={showLifecycleStages}
          onToggle={onToggleLifecycleStages}
        />

        {showLifecycleStages && (
          <>
            <Paper
              elevation={0}
              sx={{
                borderRadius: 2,
                backgroundColor: 'primary.lighter',
                border: 1,
                borderColor: 'primary.dark',
                mb: 3,
                p: 2.5,
              }}
            >
              <Stack direction="row" alignItems="flex-start" spacing={2}>
                <Iconify
                  icon="mdi:information-outline"
                  width={20}
                  sx={{ color: 'primary.dark', mt: 0.5 }}
                />
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'primary.darker' }}>
                    {t('SHOW_HIDE_LIFECYCLE_STAGES')}
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'primary.darker' }}>
                    {t(
                      'DISPLAY_LIFECYCLE_STAGES_INBOX_CONTACTS_MODULES_DISABLING_ONLY_HIDES_THE_STAGES'
                    )}
                  </Typography>
                </Box>
              </Stack>
            </Paper>

            <Stack direction="row" alignItems="center" justifyContent="space-between" mb={4}>
              <Typography variant="h5" sx={{ fontWeight: 600 }}>
                {t('SET_UP_LIFECYCLE_STAGES')}
              </Typography>
              <Stack direction="row" spacing={2}>
                <Button
                  variant="outlined"
                  sx={{ color: 'white' }}
                  onClick={handleCancelChanges}
                  disabled={!hasChanges}
                >
                  {t('CANCEL')}
                </Button>
                <Button
                  variant="contained"
                  sx={{ color: 'white' }}
                  onClick={handleSaveChanges}
                  disabled={!hasChanges || isDeleting}
                >
                  {isDeleting ? <CircularProgress size={24} /> : t('SAVE_CHANGES')}
                </Button>
              </Stack>
            </Stack>

            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <StageSection
                  title={t('ACTIVE_STAGES')}
                  description={t('TRACK_CONTACTS_MOVING_TOWARD_BECOMING_CUSTOMERS')}
                  icon="mdi:trophy-outline"
                  stages={activeStages}
                  sectionType={LifecycleStageType.ACTIVE}
                  onDragStart={handleDragStart}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onUpdateStage={updateStage}
                  onDeleteStage={onDeleteStage}
                  onSetAsDefault={setAsDefault}
                  onStageChange={handleStageChange}
                  onAddStage={addStage}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <StageSection
                  title={t('LOST_STAGES')}
                  description={t('TRACK_REASONS_WHY_CONTACTS_DIDNT_CONVERT')}
                  icon="mdi:close-circle-outline"
                  stages={lostStages}
                  sectionType={LifecycleStageType.LOST}
                  onDragStart={handleDragStart}
                  onDragOver={handleDragOver}
                  onDrop={handleDrop}
                  onUpdateStage={updateStage}
                  onDeleteStage={onDeleteStage}
                  onSetAsDefault={() => {}}
                  onStageChange={handleStageChange}
                  onAddStage={addStage}
                />
              </Grid>
            </Grid>
          </>
        )}

        <DeleteDialog
          open={deleteDialogOpen}
          onClose={closeDeleteDialog}
          onConfirm={onConfirmDelete}
          isDeleting={isDeleting}
        />

        <ToggleDialog
          open={toggleDialogOpen}
          onClose={closeToggleDialog}
          onConfirm={onConfirmToggle}
          pendingValue={pendingToggleValue}
        />
      </Container>
    </Box>
  );
};

export default LifecycleView;
