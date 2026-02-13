import type { FC } from 'react';

import { useMemo, useCallback } from 'react';

import { Box, Button, Typography } from '@mui/material';

import { toast } from 'src/components/snackbar';

import { getLiveChatScript } from '../utils/getLiveChatScript';

// ==================== Types ====================
interface ScriptData {
  tenantId: string;
  websiteToken: string;
  welcomeTitle: string;
  welcomeTagline: string;
  widgetColor: string;
}

interface CopyScriptPageProps {
  scriptData: ScriptData;
  redirectToRoot: () => void;
  t: (key: string) => string;
}

// ==================== Constants ====================
const SCRIPT_CONFIG = {
  sdkPath: '/sdk/chat-agent.js',
  codeBlockBg: '#f5f5f5',
  fontSize: '0.75rem',
} as const;

// ==================== Component ====================
export const CopyScriptPage: FC<CopyScriptPageProps> = ({ scriptData, redirectToRoot, t }) => {
  const codeString = useMemo(
    () => getLiveChatScript(SCRIPT_CONFIG.sdkPath, scriptData),
    [scriptData]
  );

  const handleCopyScript = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(codeString);
      toast.success(t('SCRIPT_COPIED_SUCCESS'));
    } catch (error) {
      toast.error(t('SCRIPT_COPY_FAILED'));
    }
  }, [codeString, t]);

  if (!scriptData) return null;

  return (
    <Box
      sx={{
        height: '90%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 1,
        p: 8,
      }}
    >
      <Box sx={{ width: '60%', textAlign: 'center', my: 5 }}>
        <Typography variant="h3" sx={{ mb: 3 }}>
          {t('CHANNEL_CREATED_SUCCESSFULLY')}
        </Typography>
        <Typography variant="body2" color="text.disabled">
          {t('LIVE_CHAT_MESSAGE')}
        </Typography>
      </Box>

      <Box sx={{ flex: 1, overflowX: 'auto', width: '800px' }}>
        <Box
          sx={{
            position: 'relative',
            bgcolor: SCRIPT_CONFIG.codeBlockBg,
            p: 2,
            borderRadius: 2,
            overflowX: 'auto',
            fontSize: SCRIPT_CONFIG.fontSize,
          }}
        >
          <Button
            size="small"
            variant="outlined"
            onClick={handleCopyScript}
            sx={{
              position: 'absolute',
              top: 8,
              right: 8,
              fontSize: '0.7rem',
              px: 1.5,
              py: 0.25,
              textTransform: 'uppercase',
            }}
          >
            {t('COPY')}
          </Button>
          <pre style={{ margin: 0, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
            <code>{codeString}</code>
          </pre>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', width: '90%' }}>
        <Button onClick={redirectToRoot} variant="contained">
          {t('FINISH')}
        </Button>
      </Box>
    </Box>
  );
};
