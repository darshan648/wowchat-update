import type { LifecycleStage } from '../types/lifecycle.types';

/**
 * Check if there are changes between current and original stages
 */
export const checkForChanges = (
  currentStages: LifecycleStage[],
  originalStages: LifecycleStage[]
): boolean => {
  if (currentStages.length !== originalStages.length) return true;

  // Normalize stages by stripping out extra fields
  const normalizeStage = (stage: LifecycleStage) => ({
    id: stage.id,
    name: stage.name,
    description: stage.description,
    order: stage.order,
    type: stage.type,
    default: stage.default,
    emoji: stage.emoji,
    isDeletable: stage.isDeletable,
  });

  const currentNormalized = currentStages
    .map(normalizeStage)
    .sort((a, b) => (a.order || 0) - (b.order || 0));
  const originalNormalized = originalStages
    .map(normalizeStage)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  for (let i = 0; i < currentNormalized.length; i++) {
    const current = currentNormalized[i];
    const original = originalNormalized[i];

    if (
      current.name !== original.name ||
      current.description !== original.description ||
      current.order !== original.order ||
      current.type !== original.type ||
      current.default !== original.default ||
      current.emoji !== original.emoji ||
      current.isDeletable !== original.isDeletable
    ) {
      return true;
    }
  }

  return false;
};

/**
 * Ensure only one default stage exists in active stages
 */
export const ensureSingleDefaultStage = (stagesArray: LifecycleStage[]): LifecycleStage[] => {
  const activeStages = stagesArray.filter((s) => s.type === 'ACTIVE');
  const defaultStages = activeStages.filter((s) => s.default);

  if (defaultStages.length > 1) {
    return stagesArray.map((stage) => ({
      ...stage,
      default: stage.type === 'ACTIVE' ? stage.id === defaultStages[0].id : false,
    }));
  }

  return stagesArray;
};

/**
 * Normalize API data to LifecycleStage format
 */
export const normalizeApiData = (apiStages: any[]): LifecycleStage[] =>
  apiStages.map((stage: any) => ({
    id: stage.id,
    name: stage.name,
    description: stage.description,
    order: stage.order,
    type: stage.type,
    default: stage.default || false,
    isDeletable: stage.isDeletable !== undefined ? stage.isDeletable : true,
    emoji: stage.emoji || ' ',
  }));

/**
 * Check if a stage ID is a new (unsaved) stage
 */
export const isNewStage = (id: string): boolean => /^\d{13}$/.test(id);

/**
 * Prepare stages for API submission
 */
export const prepareStagesForSubmit = (stages: LifecycleStage[]) => {
  const sortedActiveStages = stages
    .filter((s) => s.type === 'ACTIVE')
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const sortedLostStages = stages
    .filter((s) => s.type === 'LOST')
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

    if (stage.id && !isNewStage(stage.id)) {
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

    if (stage.id && !isNewStage(stage.id)) {
      stageData.id = stage.id;
    }

    return stageData;
  });

  return [...activeLifecycle, ...lostLifecycle];
};
