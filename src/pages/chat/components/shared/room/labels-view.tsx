import { toast } from 'sonner';
import { useBoolean } from 'minimal-shared/hooks';

import { Box, Stack, Button } from '@mui/material';

import { useTranslate } from 'src/locales';
import { useModulePermissions } from 'src/pages/auth/hooks/useModulePermissions';
import { useCreateLabelMutation } from 'src/pages/setting/components/custom-labels/slice/labelApi';
import { type ILabel, defaultLabel } from 'src/pages/setting/components/custom-labels/labels.types';
import { CustomLabelAddEditForm } from 'src/pages/setting/components/custom-labels/components/custom-label-add-edit-form';

import { Iconify } from 'src/components/iconify';

import { ChatLabel } from '../misc/chat-label';

// ----------------------------------------------------------------------

export interface LabelsViewProps {
  labels: any[];
  defaultLabels: any[];
  onSelectLabels: (labels: any[]) => void;
  onSearchLabels: (query: string) => void;
  updateLabelList: () => void;
}

export function LabelsView({
  labels,
  defaultLabels,
  onSelectLabels,
  onSearchLabels,
  updateLabelList,
}: LabelsViewProps) {
  const { t } = useTranslate('translation');
  const { isCreate, isEdit } = useModulePermissions('LABELS');

  const createLabelDialog = useBoolean();
  const [createLabel] = useCreateLabelMutation();

  const handleCreateLabel = () => {
    createLabelDialog.onTrue();
  };

  const handleSubmitData = async (label: Partial<ILabel>) => {
    function convertNullToString(obj: any) {
      return Object.fromEntries(
        Object.entries(obj).map(([key, value]) => [key, value === '' ? null : value])
      );
    }

    try {
      await createLabel(convertNullToString(label))
        .unwrap()
        .then(() => {
          toast.success(t('LABEL_CREATED_SUCCESSFULLY'));
          updateLabelList();
        })
        .catch((err) => {
          if (err.data?.message === 'labelName already exists') {
            toast.error(t('LABELNAME_ALREADY_EXISTS'));
          } else {
            toast.error(t('LABEL_CREATION_FAILED'));
          }
        });

      createLabelDialog.onFalse();
    } catch (err) {
      console.error('Error creating/updating label:', err);
    }
  };

  return (
    <Box>
      {/* HEADER + CREATE LABEL OPTION */}
      {isCreate && (
        <Stack direction="row" justifyContent="flex-end" alignItems="center" mb={1.5}>
          <Button
            size="small"
            variant="contained"
            onClick={handleCreateLabel}
            startIcon={<Iconify icon="mdi:tag-plus" width={16} height={16} />}
            sx={{ mb: 1, mt: 1, p: 1, fontSize: '1rem' }}
          >
            {t('CREATE_CUSTOM_LABEL')}
          </Button>
        </Stack>
      )}

      {/* LABEL LIST */}
      <ChatLabel
        labels={labels}
        defultLabel={defaultLabels}
        onAddRecipients={onSelectLabels}
        handleSearchLabel={onSearchLabels}
        isLabelEdit={!isEdit}
      />

      {/* CREATE / EDIT LABEL DIALOG */}
      {createLabelDialog.value && (
        <CustomLabelAddEditForm
          open={createLabelDialog.value}
          onClose={createLabelDialog.onFalse}
          title={`${t('CREATE')} ${t('CUSTOM_LABEL')}`}
          handleSubmitData={handleSubmitData}
          selectedUser={defaultLabel}
        />
      )}
    </Box>
  );
}
