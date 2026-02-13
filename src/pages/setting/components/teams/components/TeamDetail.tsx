import type { ITeamItem } from 'src/pages/setting/setting.types';

import { useForm } from 'react-hook-form';
import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { zodResolver } from '@hookform/resolvers/zod';

import { Box, Card, Chip, Stack, Button, MenuItem, Typography } from '@mui/material';

import { _teamStatus } from 'src/utils/constants';
import validationSchema from 'src/utils/validationSchema';

import { DetailsLayout } from 'src/layouts/details/Details-layout';
import { useGetMediaUrlMutation } from 'src/pages/chat/slice/chatApi';
import { useGetAssigneeList } from 'src/pages/tickets/hooks/useGetAssigneeList';
import { useUpdateTeamMutation } from 'src/pages/setting/components/teams/slice/teamApi';
import { MultiSelectAutocomplete } from 'src/pages/tickets/components/custom-multiSelect';

import { Label } from 'src/components/label';
import { toast } from 'src/components/snackbar';
import { Form, Field } from 'src/components/hook-form';
import { FormImgUploadField } from 'src/components/singlefieldedit/form-image-upload-field';

type Props = {
  currentTeam: ITeamItem | null;
  isLoading: boolean;
};

export default function TeamDetails({ currentTeam, isLoading }: Props) {
  const {
    _recordList,
    searchValue,
    open,
    isFetching,
    listScrollHandler,
    searchValueHandler,
    openListHandler,
    closeListHandler,
  } = useGetAssigneeList({
    isTeamPage: true,
    multiFieldAssign: currentTeam ? currentTeam.users : undefined,
  });

  const [getMediaUrl] = useGetMediaUrlMutation();
  const [updateTeam] = useUpdateTeamMutation();

  const [currentTenant, setCurrentTenant] = useState<any>(null);
  const [status, setStatus] = useState('');
  const { t } = useTranslation('translation');

  useEffect(() => {
    if (currentTeam) setStatus(currentTeam?.status);
  }, [currentTeam]);

  type FormUser = any;

  type CreateTeamSchemaType = {
    teamName: string;
    status: string;
    assignUsers: FormUser[] | [];
  };

  const defaultValues: CreateTeamSchemaType = {
    teamName: '',
    status: _teamStatus[0].value,
    assignUsers: [],
  };

  const fldList = [
    { name: 'teamName', required: true },
    { name: 'status', required: true },
    { name: 'assignUsers', required: true },
  ];

  const CreateTeamSchema = validationSchema(fldList, t);

  const methods = useForm<CreateTeamSchemaType>({
    mode: 'all',
    resolver: zodResolver(CreateTeamSchema),
    values: currentTeam ? { ...currentTeam, assignUsers: currentTeam.users } : defaultValues,
  });

  const handleProfileImgSubmit = async (singleFielddata: any) => {
    try {
      const response = await updateTeam({
        ProfileURL: singleFielddata.ProfileURL,
        id: currentTeam?.id ?? '',
      });

      if (response && response?.data) {
        const { data: uploadFileUrl } = await getMediaUrl({ fileName: singleFielddata.ProfileURL });
        setCurrentTenant((prev: any) => ({
          ...prev,
          ProfileURL: uploadFileUrl,
        }));
      }

      toast.success(t('TEAM_UPDATED_SUCCESSFULLY'));
    } catch (error) {
      console.error('Error in file upload process:', error);
      toast.error(t('TEAM_UPDATION_FAILED'));
    }
  };

  const { control, handleSubmit, watch } = methods;

  const onSubmit = handleSubmit(async (data) => {
    try {
      const res = await updateTeam({
        id: currentTeam?.id ?? '',
        name: data.teamName ?? '',
        users: data.assignUsers.map((user) => user.id) ?? [],
        status: data.status ?? '',
      }).unwrap();

      if (res && res.status === 200) {
        setStatus(data.status ?? '');
      }

      toast.success(t('TEAM_UPDATED_SUCCESSFULLY'));
    } catch (err) {
      toast.error(t('TEAM_UPDATION_FAILED'));
    }
  });

  const assignedUsers = watch('assignUsers');

  return (
    <DetailsLayout
      left={
        <Card sx={{ py: 4, px: 3, borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }}>
          {/* Status Badge */}
          <Box sx={{ position: 'absolute', top: 16, right: 16 }}>
            {/* <Label
              variant="soft"
              color={status === 'ACTIVE' ? 'success' : 'error'}
              sx={{
                fontSize: '0.75rem',
                fontWeight: 600,
                borderRadius: 1,
                px: 1.5,
                py: 0.5,
              }}
            >
              {status}
            </Label> */}
          </Box>

          {/* Team Profile Section */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              mb: 3,
            }}
          >
            <FormImgUploadField
              isEditable
              label="ProfileURL"
              name="ProfileURL"
              defaultValue={currentTenant}
              handleOnSubmit={handleProfileImgSubmit}
              inUserProfile
              isEdit={false}
              t={t}
            />

            {currentTeam && (
              <Box sx={{ textAlign: 'center', mt: 2 }}>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 0.5 }}>
                  {'name' in currentTeam ? (currentTeam.name as string) : ''}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('TEAM')}
                </Typography>
              </Box>
            )}
          </Box>

          {/* Team Stats Cards */}
          <Stack spacing={2}>
            <Card sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, mb: 1, color: 'text.primary' }}
              >
                {t('TEAM_STATS')}
              </Typography>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  py: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {t('TEAM_MEMBERS')}
                </Typography>
                <Chip
                  label={assignedUsers?.length || 0}
                  size="small"
                  color="primary"
                  variant="outlined"
                />
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  py: 1,
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  {t('TEAM_STATUS')}
                </Typography>
                <Label
                  color={status === 'ACTIVE' ? 'success' : 'error'}
                  sx={{
                    fontSize: '0.7rem',
                    fontWeight: 600,
                    px: 1,
                    py: 0.5,
                  }}
                >
                  {status === 'ACTIVE' ? t('ACTIVE') : t('INACTIVE')}
                </Label>
              </Box>
            </Card>

            {/* Quick Actions Card */}
            {/* <Card sx={{ p: 2, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 600, mb: 2, color: 'text.primary' }}
              >
                {t('QUICK_ACTIONS')}
              </Typography>

              <Stack spacing={1}>
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  sx={{
                    justifyContent: 'flex-start',
                    fontSize: '0.875rem',
                    py: 1,
                  }}
                >
                  {t('VIEW_TEAM_PERFORMANCE')}
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  sx={{
                    justifyContent: 'flex-start',
                    fontSize: '0.875rem',
                    py: 1,
                  }}
                >
                  {t('MANAGE_TEAM_PERMISSIONS')}
                </Button>
              </Stack>
            </Card> */}
          </Stack>
        </Card>
      }
      right={
        <Form methods={methods} onSubmit={onSubmit}>
          <Card sx={{ p: 3, borderRadius: 2, boxShadow: '0 1px 3px rgba(0,0,0,0.12)' }}>
            <Typography variant="h6" sx={{ mb: 3, fontWeight: 600, color: 'text.primary' }}>
              {t('TEAM_SETTINGS')}
            </Typography>

            {/* Basic Information Section */}
            <Box sx={{ mb: 4 }}>
              <Typography
                variant="subtitle1"
                sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}
              >
                {t('BASIC_INFORMATION')}
              </Typography>

              <Box
                sx={{
                  rowGap: 2,
                  columnGap: 2,
                  display: 'grid',
                  gridTemplateColumns: {
                    xs: 'repeat(1, 1fr)',
                    sm: 'repeat(2, 1fr)',
                  },
                }}
              >
                <Field.Text
                  name="teamName"
                  label={t('TEAM_NAME')}
                  placeholder={`${t('ENTER')} ${t('TEAM_NAME')}`}
                  slotProps={{
                    inputLabel: { shrink: true },
                    input: {
                      sx: { borderRadius: 1 },
                    },
                  }}
                />

                <Field.Select
                  name="status"
                  label={t('STATUS')}
                  slotProps={{
                    inputLabel: { shrink: true },
                    select: {
                      sx: { borderRadius: 1 },
                    },
                  }}
                >
                  {_teamStatus.map((s, index) => (
                    <MenuItem key={index} value={s.value}>
                      {s.label}
                    </MenuItem>
                  ))}
                </Field.Select>
              </Box>
            </Box>

            {/* Team Members Section */}
            <Box sx={{ mb: 4 }}>
              <Typography
                variant="subtitle1"
                sx={{ mb: 2, fontWeight: 600, color: 'text.primary' }}
              >
                {t('TEAM_MEMBERS')}
              </Typography>

              <Box sx={{ mb: 2 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  {t('ASSIGN_USERS_TO_TEAM')}
                </Typography>

                <MultiSelectAutocomplete
                  name="assignUsers"
                  label={t('ASSIGNED_TO')}
                  placeholder={`+ ${t('ADD_TEAM_MEMBERS')}`}
                  isOptionEqualToValue={(a, b) => a.id === b.id}
                  options={_recordList}
                  searchValue={searchValue}
                  listScrollHandler={listScrollHandler}
                  searchValueHandler={searchValueHandler}
                  open={open}
                  openListHandler={openListHandler}
                  closeListHandler={closeListHandler}
                  isFetching={isFetching}
                />
              </Box>

              {/* Selected Members Preview */}
              {assignedUsers && assignedUsers.length > 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500, mb: 1 }}>
                    {t('SELECTED_MEMBERS')} ({assignedUsers.length})
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {assignedUsers.slice(0, 5).map((user: FormUser) => (
                      <Chip
                        key={user.id}
                        label={
                          `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email
                        }
                        size="small"
                        variant="outlined"
                      />
                    ))}
                    {assignedUsers.length > 5 && (
                      <Chip
                        label={`+${assignedUsers.length - 5} more`}
                        size="small"
                        variant="outlined"
                        color="default"
                      />
                    )}
                  </Box>
                </Box>
              )}
            </Box>

            {/* Save Button */}
            <Stack sx={{ mt: 4, alignItems: 'flex-end' }}>
              <Button
                type="submit"
                variant="contained"
                sx={{
                  borderRadius: 1,
                  px: 4,
                  py: 1,
                  fontWeight: 600,
                  textTransform: 'none',
                  minWidth: 120,
                }}
              >
                {t('SAVE_CHANGES')}
              </Button>
            </Stack>
          </Card>
        </Form>
      }
    />
  );
}
