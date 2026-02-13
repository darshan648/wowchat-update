import type { ITeamItem } from 'src/pages/setting/setting.types';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { _teamStatus } from 'src/utils/constants';
import validationSchema from 'src/utils/validationSchema';

import { useTranslate } from 'src/locales';

// ----------------------------------------------------------------------

type CreateTeamSchemaType = {
  teamName: string;
  status: string;
  assignUsers: any[];
};

interface UseTeamFormProps {
  selectedTeam?: ITeamItem;
  handleSubmitData: (data: any) => void;
  onClose: () => void;
}

export function useTeamForm({ selectedTeam, handleSubmitData, onClose }: UseTeamFormProps) {
  const { t } = useTranslate('translation');

  const fldList = [
    { name: 'teamName', required: true },
    { name: 'status', required: true },
    { name: 'assignUsers', required: true },
  ];

  const CreateTeamSchema = validationSchema(fldList, t);

  const selectedAssignUsers =
    selectedTeam?.users.map((user) => ({ ...user, name: user.username })) ?? [];

  const defaultValues: CreateTeamSchemaType = {
    teamName: '',
    status: _teamStatus[0].value,
    assignUsers: [],
  };

  const methods = useForm<CreateTeamSchemaType>({
    mode: 'all',
    resolver: zodResolver(CreateTeamSchema),
    values: selectedTeam
      ? {
          teamName: selectedTeam.teamName,
          status: selectedTeam.status,
          assignUsers: selectedAssignUsers,
        }
      : defaultValues,
  });

  const { reset, handleSubmit } = methods;

  const onSubmit = handleSubmit(async (data) => {
    const idList = data.assignUsers.length > 0 ? data.assignUsers.map((user) => user.id) : [];
    const updatedData = { ...data, assignUsers: idList };
    handleSubmitData(updatedData);
    reset();
  });

  const onCancel = () => {
    onClose();
    reset();
  };

  return {
    methods,
    onSubmit,
    onCancel,
  };
}
