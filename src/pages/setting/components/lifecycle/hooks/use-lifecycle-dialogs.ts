import { useState } from 'react';

/**
 * Hook to manage UI state for dialogs and modals
 */
export const useLifecycleDialogs = () => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [stageToDelete, setStageToDelete] = useState<string | null>(null);
  const [toggleDialogOpen, setToggleDialogOpen] = useState(false);
  const [pendingToggleValue, setPendingToggleValue] = useState<boolean | null>(null);

  const openDeleteDialog = (stageId: string) => {
    setStageToDelete(stageId);
    setDeleteDialogOpen(true);
  };

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setStageToDelete(null);
  };

  const openToggleDialog = (value: boolean) => {
    setPendingToggleValue(value);
    setToggleDialogOpen(true);
  };

  const closeToggleDialog = () => {
    setToggleDialogOpen(false);
    setPendingToggleValue(null);
  };

  return {
    // Delete dialog
    deleteDialogOpen,
    stageToDelete,
    openDeleteDialog,
    closeDeleteDialog,

    // Toggle dialog
    toggleDialogOpen,
    pendingToggleValue,
    openToggleDialog,
    closeToggleDialog,
  };
};
