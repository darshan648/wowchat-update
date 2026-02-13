import { Box } from '@mui/system';

import { DashboardLayout } from 'src/layouts/dashboard';

import { Content403 } from './403-content';

// ----------------------------------------------------------------------

export function View403() {
  return (
    <DashboardLayout>
      <Box sx={{ height: '100%', width: '100%', textAlign: 'center' }}>
        <Content403 />
      </Box>
    </DashboardLayout>
  );
}
