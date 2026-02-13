// types.ts
export enum LifecycleStageType {
  ACTIVE = 'ACTIVE',
  LOST = 'LOST',
}

export interface LifecycleStage {
  id: string;
  name: string;
  description: string | null;
  order: number | null;
  type: LifecycleStageType;
  default: boolean;
  isDeletable?: boolean;
  emoji?: string;
  createdAt?: string;
  contacts?: any[];
  conversations?: any[];
}

export interface StageCardProps {
  stage: LifecycleStage;
  index: number;
  stageNumber?: number;
  section: LifecycleStageType;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, stageId: string) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>, stageId: string) => void;
  onUpdateStage: (id: string, updated: Partial<LifecycleStage>) => void;
  onDeleteStage: (id: string) => void;
  onSetAsDefault: (id: string) => void;
  onStageChange: () => void;
}