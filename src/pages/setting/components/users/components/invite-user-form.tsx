import { useFieldArray, useFormContext } from 'react-hook-form';

import { Box, Stack, Button, Divider } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import { InviteUserFormItem } from './invite-user-form-item';
import { userDefaultItem } from '../hooks/use-invite-user-form';

const getFieldNames = (index: number) => ({
  email: `newUsers[${index}].email`,
  roleId: `newUsers[${index}].roleId`,
  status: `newUsers[${index}].status`,
  reportTo: `newUsers[${index}].reportTo`,
});

export const InviteUserForm = ({
  selectedUser,
  roles,
  handleSelectedRole,
  reportUserList,
  handleScroll,
}: any) => {
  const { control } = useFormContext();
  const { t } = useTranslate('translation');

  const { fields, append, remove } = useFieldArray({ control, name: 'newUsers' });

  return (
    <Box>
      <Stack spacing={3}>
        {fields.map((item, index) => (
          <Box key={item.id}>
            <Divider sx={{ my: 0.5, borderStyle: 'dashed' }} />
            <InviteUserFormItem
              fieldNames={getFieldNames(index)}
              onRemoveItem={() => remove(index)}
              selectedUser={Boolean(selectedUser)}
              selectedUserVal={selectedUser}
              handleSelectedRole={handleSelectedRole}
              roles={roles}
              reportUserList={reportUserList}
              indexVal={index}
              handleScroll={handleScroll}
            />
          </Box>
        ))}
      </Stack>

      {!selectedUser && (
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            alignItems: { xs: 'flex-end', md: 'center' },
            mt: 3,
          }}
        >
          <Button
            size="small"
            color="primary"
            startIcon={<Iconify icon="mingcute:add-line" />}
            onClick={() => append(userDefaultItem)}
            disabled={fields.length >= 5}
            sx={{ flexShrink: 0 }}
          >
            {t('ADD_MORE')}
          </Button>
        </Box>
      )}
    </Box>
  );
};
