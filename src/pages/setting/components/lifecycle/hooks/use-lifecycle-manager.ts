import { useDispatch } from 'react-redux';
import { useRef, useState, useEffect, useCallback } from 'react';

import { useTranslate } from 'src/locales';
import { useAppSelector } from 'src/hook/hooks';
import { setLoginApiData } from 'src/pages/auth/slice/authSlice';

import { toast } from 'src/components/snackbar';

import { LifecycleStageType, type LifecycleStage } from '../types/lifecycle.types';
import { useUpdatetenantsettingMutation } from '../../organization/slice/organizationApi';
import {
  checkForChanges,
  normalizeApiData,
  ensureSingleDefaultStage,
} from '../utils/lifecycle.utils';
import {
  useFilterLifecycleMutation,
  //  useUpdatetenantsettingMutation,
  useCreateLifecycleMutation,
  useDeleteLifecycleMutation,
  useUpdateLifecycleMutation,
} from '../slice/lifecycleApi';

/**
 * Hook to manage lifecycle stages including CRUD operations, drag & drop, and settings
 */
export const useLifecycleManager = () => {
  const { loginApiData } = useAppSelector((state: any) => state.auth);
  const dispatch = useDispatch();
  const { t } = useTranslate('translation');

  // State
  const [showLifecycleStages, setShowLifecycleStages] = useState(
    loginApiData?.lifecycleStatus ?? true
  );
  const [stages, setStages] = useState<LifecycleStage[]>([]);
  const [originalStages, setOriginalStages] = useState<LifecycleStage[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // API Mutations
  const [getlifecycleFields] = useFilterLifecycleMutation();
  const [addlifecycleFields] = useCreateLifecycleMutation();
  const [updateLifecycle] = useUpdateLifecycleMutation();
  const [deleteLifecycle, { isLoading: isDeleting }] = useDeleteLifecycleMutation();
  const [updateSettings] = useUpdatetenantsettingMutation();

  const changeCheckRef = useRef(false);

  // Fetch lifecycle stages
  // Fetch lifecycle stages
  const getLifecycleListFunc = useCallback(
    async (params: any) => {
      try {
        setIsLoading(true);
        const res = await getlifecycleFields(params).unwrap();

        const normalizedStages = normalizeApiData(res.list || []);

        setOriginalStages(normalizedStages);
        setStages(normalizedStages);
        setHasChanges(false);
        changeCheckRef.current = false;
      } catch (error) {
        console.error('Error fetching lifecycle stages:', error);
        toast.error(t('LIFECYCLE_FAIL'));
      } finally {
        setIsLoading(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [getlifecycleFields]
  );

  useEffect(() => {
    getLifecycleListFunc({});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check for changes
  useEffect(() => {
    if (changeCheckRef.current) {
      const hasChangesDetected = checkForChanges(stages, originalStages);
      setHasChanges(hasChangesDetected);
      changeCheckRef.current = false;
    }
  }, [stages, originalStages]);

  const handleStageChange = () => {
    changeCheckRef.current = true;
  };

  // Get filtered stages
  const activeStages = stages
    .filter((s) => s.type === LifecycleStageType.ACTIVE)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const lostStages = stages
    .filter((s) => s.type === LifecycleStageType.LOST)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  // Update stage
  const updateStage = (id: string, updates: Partial<LifecycleStage>) => {
    setStages((prev) => {
      let updatedStages = prev.map((s) => (s.id === id ? { ...s, ...updates } : s));

      if (updates.default === true) {
        const stageToUpdate = prev.find((s) => s.id === id);
        if (stageToUpdate && stageToUpdate.type === LifecycleStageType.ACTIVE) {
          updatedStages = updatedStages.map((stage) => ({
            ...stage,
            default: stage.id === id && stage.type === LifecycleStageType.ACTIVE,
          }));
        }
      }

      updatedStages = ensureSingleDefaultStage(updatedStages);
      return updatedStages;
    });

    handleStageChange();
  };

  // Set as default
  const setAsDefault = (id: string) => {
    setStages((prev) => {
      const targetStage = prev.find((s) => s.id === id);

      if (!targetStage || targetStage.type !== LifecycleStageType.ACTIVE) {
        return prev;
      }

      const updatedStages = prev.map((stage) => ({
        ...stage,
        default: stage.id === id && stage.type === LifecycleStageType.ACTIVE,
      }));

      return updatedStages;
    });

    handleStageChange();
  };

  // Add stage
  const addStage = (type: LifecycleStageType) => {
    const sameTypeStages = stages.filter((s) => s.type === type);
    const maxOrder =
      sameTypeStages.length > 0 ? Math.max(...sameTypeStages.map((s) => s.order || 0)) : -1;

    const newStage: LifecycleStage = {
      id: Date.now().toString(),
      name: '',
      description: null,
      order: maxOrder + 1,
      type,
      default: false,
      isDeletable: true,
      emoji: ' ',
    };

    setStages((prev) => [...prev, newStage]);
    handleStageChange();
  };

  // Delete stage
  const handleDeleteStage = async (id: string) => {
    const isNewStage = id.match(/^\d{13}$/);
    const stageToDeleteObj = stages.find((s) => s.id === id);

    if (stageToDeleteObj?.default) {
      toast.error('Cannot delete the default stage');
      return { success: false };
    }

    if (isNewStage) {
      setStages((prev) => {
        const remaining = prev.filter((s) => s.id !== id);
        const typeToReorder = prev.find((s) => s.id === id)?.type;

        let updatedStages = remaining;
        if (typeToReorder) {
          updatedStages = remaining.map((s) => {
            if (s.type === typeToReorder) {
              const sameType = remaining
                .filter((x) => x.type === typeToReorder)
                .sort((a, b) => (a.order || 0) - (b.order || 0));
              const newOrder = sameType.findIndex((x) => x.id === s.id);
              return { ...s, order: newOrder };
            }
            return s;
          });
        }

        return updatedStages;
      });

      handleStageChange();
      return { success: true };
    }

    return { success: false, requiresConfirmation: true };
  };

  // Confirm delete stage (for existing stages)
  const confirmDeleteStage = async (id: string) => {
    try {
      await deleteLifecycle(id).unwrap();
      toast.success(t('LIFECYCLE_STAGE_DELETED_SUCCESSFULLY') || 'Stage deleted successfully');
      getLifecycleListFunc({});
      return { success: true };
    } catch (error: any) {
      toast.error(error?.data?.message || t('LIFECYCLE_FAIL'));
      console.error('Error deleting stage:', error);
      return { success: false };
    }
  };

  // Save changes
  const handleSaveChanges = async () => {
    try {
      const activeDefaults = stages.filter(
        (s) => s.type === LifecycleStageType.ACTIVE && s.default === true
      );

      if (activeDefaults.length !== 1) {
        toast.error(t('LIFECYCLE_FAIL'));
        return;
      }

      // Filter out empty name stages
      const validStages = stages.filter((stage) => {
        if (!stage.name.trim()) {
          toast.error(t('STAGE_EMPTY'));
          return false;
        }
        return true;
      });

      if (validStages.length !== stages.length) {
        return;
      }

      const existingStageIds = originalStages.map((stage) => stage.id);
      const currentStageIds = validStages.map((stage) => stage.id);
      const stagesToDelete = existingStageIds.filter((id) => !currentStageIds.includes(id));

      // Delete stages individually
      if (stagesToDelete.length > 0) {
        for (const stageId of stagesToDelete) {
          try {
            await deleteLifecycle(stageId).unwrap();
          } catch (error: any) {
            console.error(`Error deleting stage ${stageId}:`, error);
          }
        }
      }

      const sortedActiveStages = validStages
        .filter((s) => s.type === LifecycleStageType.ACTIVE)
        .sort((a, b) => (a.order || 0) - (b.order || 0));

      const sortedLostStages = validStages
        .filter((s) => s.type === LifecycleStageType.LOST)
        .sort((a, b) => (a.order || 0) - (b.order || 0));

      const activeLifecycle = sortedActiveStages.map((stage, index) => {
        const stageData: any = {
          name: stage.name.trim(),
          order: index + 1,
          description: stage.description || '',
          type: stage.type,
          emoji: stage.emoji || ' ',
          default: stage.default,
        };

        if (stage.id && !stage.id.match(/^\d{13}$/)) {
          stageData.id = stage.id;
        }

        return stageData;
      });

      const lostLifecycle = sortedLostStages.map((stage, index) => {
        const stageData: any = {
          name: stage.name.trim(),
          order: index + 1,
          description: stage.description || '',
          type: stage.type,
          emoji: stage.emoji || ' ',
        };

        if (stage.id && !stage.id.match(/^\d{13}$/)) {
          stageData.id = stage.id;
        }

        return stageData;
      });

      const lifecycle = [...activeLifecycle, ...lostLifecycle];

      if (lifecycle.length === 0) {
        toast.error('No lifecycle stages to save');
        return;
      }

      const stagesToUpdate = lifecycle.filter((s) => s.id);
      const stagesToCreate = lifecycle.filter((s) => !s.id);

      // Filter to find only changed stages
      const changedStages = stagesToUpdate.filter((updatedStage) => {
        const original = originalStages.find((o) => o.id === updatedStage.id);
        if (!original) return true;

        return (
          updatedStage.name !== original.name ||
          (updatedStage.description || '') !== (original.description || '') ||
          updatedStage.order !== original.order ||
          updatedStage.type !== original.type ||
          (updatedStage.emoji || ' ') !== (original.emoji || ' ') ||
          updatedStage.default !== original.default
        );
      });

      // Update existing stages
      if (changedStages.length > 0) {
        await Promise.all(
          changedStages.map((stage) => updateLifecycle({ id: stage.id, updates: stage }).unwrap())
        );
      }

      // Create new stages
      if (stagesToCreate.length > 0) {
        const payload = { lifecycle: stagesToCreate };
        await addlifecycleFields(payload).unwrap();
      }

      toast.success(t('LIFECYCLE_STAGE_CREATED_SUCCESSFULLY'));
      getLifecycleListFunc({});
    } catch (error: any) {
      console.log(error?.data?.message || 'Failed to save lifecycle stages. Please try again.');
      toast.error(error?.data?.message || t('LIFECYCLE_FAIL'));
      console.error('Error saving lifecycle stages:', error);
    }
  };

  // Cancel changes
  const handleCancelChanges = () => {
    setStages([...originalStages]);
    setHasChanges(false);
    changeCheckRef.current = false;
  };

  // Toggle lifecycle stages
  const toggleLifecycleStages = async (value: boolean) => {
    try {
      setShowLifecycleStages(value);
      dispatch(setLoginApiData({ ...loginApiData, lifecycleStatus: value }));
      await updateSettings({ showLifecyclestatus: value }).unwrap();
      toast.success(t('LIFECYCLE_STAGE_UPDATED_SUCCESSFULLY'));
      return { success: true };
    } catch (error: any) {
      toast.error(error?.data?.message || t('LIFECYCLE_FAIL'));
      console.error('Error updating lifecycle settings:', error);
      return { success: false };
    }
  };

  return {
    // State
    showLifecycleStages,
    stages,
    setStages,
    activeStages,
    lostStages,
    hasChanges,
    isLoading,
    isDeleting,

    // Actions
    updateStage,
    setAsDefault,
    addStage,
    handleDeleteStage,
    confirmDeleteStage,
    handleSaveChanges,
    handleCancelChanges,
    toggleLifecycleStages,
    handleStageChange,
  };
};
