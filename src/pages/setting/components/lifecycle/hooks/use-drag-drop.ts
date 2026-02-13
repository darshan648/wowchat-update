import { useState } from 'react';

import type { LifecycleStage } from '../types/lifecycle.types';

/**
 * Hook to manage drag and drop functionality for lifecycle stages
 */
export const useDragDrop = (
  stages: LifecycleStage[],
  setStages: React.Dispatch<React.SetStateAction<LifecycleStage[]>>,
  onStageChange: () => void
) => {
  const [draggedStageId, setDraggedStageId] = useState<string | null>(null);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, stageId: string) => {
    e.dataTransfer.setData('stageId', stageId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggedStageId(stageId);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetStageId: string) => {
    e.preventDefault();
    const draggedId = e.dataTransfer.getData('stageId');
    if (!draggedId || draggedId === targetStageId) {
      setDraggedStageId(null);
      return;
    }

    const draggedStage = stages.find((s) => s.id === draggedId);
    const targetStage = stages.find((s) => s.id === targetStageId);
    if (!draggedStage || !targetStage || draggedStage.type !== targetStage.type) {
      setDraggedStageId(null);
      return;
    }

    setStages((prev) => {
      const sameTypeStages = prev
        .filter((s) => s.type === draggedStage.type)
        .sort((a, b) => (a.order || 0) - (b.order || 0));

      const draggedIndex = sameTypeStages.findIndex((s) => s.id === draggedId);
      const targetIndex = sameTypeStages.findIndex((s) => s.id === targetStageId);

      sameTypeStages.splice(draggedIndex, 1);
      sameTypeStages.splice(targetIndex, 0, draggedStage);

      const reordered = sameTypeStages.map((s, idx) => ({ ...s, order: idx }));
      const updatedStages = prev.filter((s) => s.type !== draggedStage.type).concat(reordered);

      return updatedStages;
    });

    onStageChange();
    setDraggedStageId(null);
  };

  const handleDragEnd = () => {
    setDraggedStageId(null);
  };

  return {
    draggedStageId,
    handleDragStart,
    handleDragOver,
    handleDrop,
    handleDragEnd,
  };
};
