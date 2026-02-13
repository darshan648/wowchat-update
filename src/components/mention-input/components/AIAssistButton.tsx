import type { TFunction } from 'i18next';

import { usePopover } from 'minimal-shared/hooks';

import { Tooltip, IconButton, CircularProgress } from '@mui/material';

import { Iconify } from 'src/components/iconify';

import { menuList } from '../utils';
import { ActionMenu } from './ActionMenu';
import { CustomButton } from './CustomButton';

import type { actionName } from '../types';
import type { aiResponseHandlerType } from '../useMentionInput';

interface AIAssistButtonProps {
  t: TFunction<string, undefined>;
  isFetchingAIReply: boolean;
  isSendMessageLoading: boolean;
  aiResponseHandler: (params: aiResponseHandlerType) => Promise<void>;
  menuClickHandler: (actionName: actionName) => void;
  selectedMenu: actionName;
  message: string;
  isAIButtonsDisabled?: boolean;
  compact?: boolean;
}

export const AIAssistButton = ({
  t,
  isFetchingAIReply,
  isSendMessageLoading,
  aiResponseHandler,
  menuClickHandler,
  selectedMenu,
  message,
  isAIButtonsDisabled = false,
  compact = false,
}: AIAssistButtonProps) => {
  const menuActions = usePopover();

  const isDisabled = !!(isFetchingAIReply || isSendMessageLoading || isAIButtonsDisabled);

  const handleGenerateReplyClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (!message || (message && message.length <= 30)) {
      menuClickHandler('helpMeWrite');
      return;
    }
    menuActions.onOpen(event);
  };

  return (
    <>
      {/* AI Generate Reply */}
      <Tooltip title={t('GENERATE_REPLY')} placement="top">
        <span>
          <IconButton
            disabled={isDisabled}
            onClick={() => aiResponseHandler({ type: 'ai-assist' })}
          >
            {isFetchingAIReply ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              <Iconify icon="proicons:pencil-sparkle" />
            )}
          </IconButton>
        </span>
      </Tooltip>

      {/* AI Assist */}
      <CustomButton
        label={t('AI_ASSIST')}
        startIcon={<Iconify icon="ph:sparkle-bold" width={16} />}
        onClickHandler={handleGenerateReplyClick}
        disabled={isDisabled}
        compact={compact}
      />

      {/* ---------------- AI Action Menu ---------------- */}
      <ActionMenu
        t={t}
        menuActions={menuActions}
        menuList={Object.values(menuList)}
        menuClickHandler={menuClickHandler}
        selectedMenu={selectedMenu}
      />
    </>
  );
};
