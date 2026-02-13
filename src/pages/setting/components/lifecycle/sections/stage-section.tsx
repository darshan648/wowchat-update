import React from 'react';

import { Box, Paper, Stack, Button, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import StageCard from '../components/stage-card';

import type { LifecycleStage, LifecycleStageType } from '../types/lifecycle.types';

interface StageSectionProps {
  title: string;
  description: string;
  icon: string;
  stages: LifecycleStage[];
  sectionType: LifecycleStageType;
  onDragStart: (e: React.DragEvent<HTMLDivElement>, stageId: string) => void;
  onDragOver: (e: React.DragEvent<HTMLDivElement>) => void;
  onDrop: (e: React.DragEvent<HTMLDivElement>, stageId: string) => void;
  onUpdateStage: (id: string, updated: Partial<LifecycleStage>) => void;
  onDeleteStage: (id: string) => void;
  onSetAsDefault: (id: string) => void;
  onStageChange: () => void;
  onAddStage: (type: LifecycleStageType) => void;
}

const StageSection: React.FC<StageSectionProps> = ({
  title,
  description,
  icon,
  stages,
  sectionType,
  onDragStart,
  onDragOver,
  onDrop,
  onUpdateStage,
  onDeleteStage,
  onSetAsDefault,
  onStageChange,
  onAddStage,
}) => {
  const { t } = useTranslate('translation');
  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'background.paper',
        height: '100%',
      }}
    >
      <Box sx={{ p: 3, borderBottom: '1px solid', borderColor: 'divider' }}>
        <Stack direction="row" alignItems="flex-start" spacing={2}>
          <Box
            sx={{
              width: 40,
              height: 40,
              bgcolor: 'primary.lighter',
              borderRadius: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Iconify icon={icon} width={24} sx={{ color: 'primary.dark' }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
              {title}
            </Typography>
            <Typography variant="body2" sx={{ color: 'grey.600' }}>
              {description}
            </Typography>
          </Box>
        </Stack>
      </Box>

      <Box sx={{ p: 3 }}>
        {stages.length === 0 ? (
          <Typography variant="body2" sx={{ color: 'grey.500', textAlign: 'center', py: 4 }}>
            {t('NO_TITLE_FOUND_ADD_ONE_TO_GET_STARTED')}
          </Typography>
        ) : (
          stages.map((stage, index) => (
            <StageCard
              key={stage.id}
              stage={stage}
              index={index}
              stageNumber={sectionType === 'ACTIVE' ? index + 1 : undefined}
              section={sectionType}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDrop={onDrop}
              onUpdateStage={onUpdateStage}
              onDeleteStage={onDeleteStage}
              onSetAsDefault={onSetAsDefault}
              onStageChange={onStageChange}
            />
          ))
        )}

        <Button
          fullWidth
          variant="outlined"
          startIcon={<Iconify icon="mdi:plus" width={20} />}
          onClick={() => onAddStage(sectionType)}
          sx={{
            mt: 2,
          }}
        >
          {t('ADD_TITLE_STAGE')}
        </Button>
      </Box>
    </Paper>
  );
};

export default StageSection;
