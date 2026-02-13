import type { Theme, SxProps } from '@mui/material';

import { AuthLoader } from 'src/pages/auth/shared';

import { AnimateLogoRotate } from 'src/components/animate';

interface AutoLoginLoaderProps {
  isLoading: boolean;
  isRecaptchaReady: boolean;
  loadingMessage: string;
  containerSx?: SxProps<Theme>;
}

/**
 * Pure presentational component for auto-login loading state
 * Displays animated logo, loader spinner, and message
 */
export function AutoLoginLoader({
  isLoading,
  isRecaptchaReady,
  loadingMessage,
  containerSx = { textAlign: 'center' },
}: AutoLoginLoaderProps) {
  return (
    <div style={containerSx as React.CSSProperties}>
      <AnimateLogoRotate sx={{ mb: 3, mx: 'auto' }} />
      {(isLoading || !isRecaptchaReady) && <AuthLoader />}
      <h2>{loadingMessage}</h2>
    </div>
  );
}
