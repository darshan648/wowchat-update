import { Box } from '@mui/material';

import { View500 } from 'src/pages/error/view';

import { LoadingScreen } from 'src/components/loading-screen';

export const BillingPage = () => {
  const loader = false; // Replace with actual loading state
  const error = false; // Replace with actual error state

  if (loader)
    return (
      <Box sx={{ height: '100%' }}>
        <LoadingScreen />
      </Box>
    );

  if (error) return <View500 />;

  return (
    <Box
      style={{ height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
    >
      This is Billing Page
    </Box>
  );
};
