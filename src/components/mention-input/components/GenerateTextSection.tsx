import type { TFunction } from 'i18next';

import { useState, useEffect } from 'react';
import { usePopover } from 'minimal-shared/hooks';

import {
  Box,
  Divider,
  Skeleton,
  useTheme,
  TextField,
  useMediaQuery,
  InputAdornment,
  CircularProgress,
} from '@mui/material';

import { Iconify } from 'src/components/iconify';

import { menuList } from '../utils';
import { ActionMenu } from './ActionMenu';
import { CustomButton } from './CustomButton';
import { MessageBlock } from './MessageBlock';

import type { type, actionName } from '../types';
import type { aiResponseHandlerType } from '../useMentionInput';

interface GenerateTextSectionProps {
  t: TFunction;
  setIsGenerateTxtModalOpen: React.Dispatch<React.SetStateAction<boolean>>;
  aiResponseHandler: (params: aiResponseHandlerType) => Promise<void>;
  generatedText?: string;
  isFetchingAIReply?: boolean;
  insertBtnHandler?: () => void;
  clearGeneratedText?: () => void;
  messageBeforeTransform?: string | null;
  transformMessageMode?: actionName;
  resetTransformStates?: () => void;
  cancelAIRequest: () => void;
}

interface IhandleAiTextGeneration {
  type: type;
  actionName: actionName;
  promptTxt?: string;
}

export const GenerateTextSection = ({
  t,
  setIsGenerateTxtModalOpen,
  aiResponseHandler = async () => {},
  generatedText = '',
  insertBtnHandler = () => {},
  clearGeneratedText = () => {},
  messageBeforeTransform = null,
  transformMessageMode = null,
  resetTransformStates = () => {},
  cancelAIRequest = () => {},
}: GenerateTextSectionProps) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const menuActions = usePopover();

  const msgBlockMaxHeight = {
    xs: 'clamp(96px, 18vh, 180px)',
    sm: 'clamp(110px, 16vh, 200px)',
    md: 'clamp(120px, 18vh, 240px)',
    lg: 'clamp(140px, 20vh, 280px)',
  } as const;

  const [promptText, setPromptText] = useState('');
  const [previousPrompt, setPreviousPrompt] = useState<string>('');
  const [selectedMenu, setSelectedMenu] = useState<actionName>(null);

  const [loading, setLoading] = useState({
    generate: false,
    transform: false,
    recreate: false,
  });

  const isLoading = loading.generate || loading.transform || loading.recreate;
  const hasGeneratedText = !!generatedText && !isLoading;
  const isPromptChanged = promptText.trim() !== previousPrompt.trim();

  const selectedMenuObj = (menuItem: string) => {
    if (menuItem) return menuList[menuItem as keyof typeof menuList] ?? '';
    return null;
  };

  const updatedMenuList = () =>
    Object.values(menuList).filter((menuItem) =>
      ['formalize', 'elaborate', 'shorten'].includes(menuItem.name)
    );

  const setLoader = (key: 'generate' | 'transform' | 'recreate', value: boolean) =>
    setLoading((prev) => ({ ...prev, [key]: value }));

  const handleAiTextGeneration = async ({
    type,
    actionName = null,
    promptTxt,
  }: IhandleAiTextGeneration) => {
    const trimmed = promptTxt?.trim() ?? '';
    const loaderKey =
      type === 'generate-text'
        ? 'generate'
        : type === 'transform-message'
          ? 'transform'
          : 'generate';

    setLoader(loaderKey, true);

    try {
      await aiResponseHandler({
        type,
        promptText: trimmed,
        ...(actionName && { mode: actionName }),
      });

      if (type === 'generate-text') setPreviousPrompt(trimmed);
    } finally {
      setLoader(loaderKey, false);
    }
  };

  const menuClickHandler = (actionName: actionName) => {
    const reqType = messageBeforeTransform ? 'transform-message' : 'generate-text';
    const txt = messageBeforeTransform ?? promptText;

    setSelectedMenu(actionName);
    handleAiTextGeneration({ type: reqType, actionName, promptTxt: txt });
  };

  const recreateBtnHandler = async () => {
    if (!generatedText) return;

    const reqType = messageBeforeTransform ? 'transform-message' : 'generate-text';
    const txt = messageBeforeTransform ?? promptText;

    setLoader('recreate', true);
    try {
      await handleAiTextGeneration({
        type: reqType,
        actionName: selectedMenu ?? 'helpMeWrite',
        promptTxt: txt,
      });
    } finally {
      setLoader('recreate', false);
    }
  };

  const cancelBtnHandler = () => {
    setIsGenerateTxtModalOpen(false);
    setPromptText('');
    clearGeneratedText();
    if (transformMessageMode) resetTransformStates();
    cancelAIRequest();
  };

  useEffect(() => {
    if (transformMessageMode && messageBeforeTransform) {
      setSelectedMenu(transformMessageMode === 'polish' ? null : transformMessageMode);
      handleAiTextGeneration({
        type: 'transform-message',
        actionName: transformMessageMode,
        promptTxt: messageBeforeTransform,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transformMessageMode]);

  const renderActionButtons = () => (
    <Box sx={{ display: 'flex', gap: 1 }}>
      <CustomButton label={t('CANCEL')} onClickHandler={cancelBtnHandler} />
      <CustomButton
        label={loading.generate ? t('GENERATING') : hasGeneratedText ? t('UPDATE') : t('CREATE')}
        startIcon={!hasGeneratedText && <Iconify icon="mdi:auto-fix" width={16} />}
        disabled={
          !promptText.trim() ||
          promptText.trim().length < 15 ||
          isLoading ||
          (hasGeneratedText && !isPromptChanged)
        }
        onClickHandler={() =>
          handleAiTextGeneration({
            type: 'generate-text',
            actionName: selectedMenu ?? 'helpMeWrite',
            promptTxt: promptText,
          })
        }
      />
    </Box>
  );

  const renderInput = () => (
    <>
      <TextField
        fullWidth
        size="small"
        multiline
        maxRows={5}
        value={promptText}
        disabled={isLoading}
        onChange={(e) => setPromptText(e.target.value)}
        placeholder={t('HELP_PROMPT')}
        onKeyDown={async (e) => {
          if (e.key === 'Enter' && !e.shiftKey && promptText.trim().length >= 15) {
            e.preventDefault();
            await handleAiTextGeneration({
              type: 'generate-text',
              actionName: selectedMenu ?? 'helpMeWrite',
              promptTxt: promptText,
            });
          }
        }}
        sx={{
          minWidth: 0,
          '& .MuiOutlinedInput-root': {
            fontSize: '0.875rem',
            paddingRight: '8px',
            alignItems: 'flex-start',
            paddingTop: '8px',
            paddingBottom: '8px',
          },
          '& .MuiInputBase-inputMultiline': { paddingTop: '4px', paddingBottom: '4px' },
        }}
        autoFocus
        slotProps={{
          input: {
            startAdornment: (
              <InputAdornment position="start" sx={{ marginTop: '4px', alignSelf: 'flex-start' }}>
                <Iconify icon="proicons:pencil-sparkle" width={16} />
              </InputAdornment>
            ),
            endAdornment: (
              <InputAdornment
                position="end"
                sx={{ alignSelf: 'flex-end', display: { xs: 'none', sm: 'flex' }, ml: 1 }}
              >
                {renderActionButtons()}
              </InputAdornment>
            ),
          },
        }}
      />
      <Box sx={{ display: { xs: 'flex', sm: 'none' }, justifyContent: 'flex-end', mt: 1 }}>
        {renderActionButtons()}
      </Box>
    </>
  );

  const renderOriginalMessageSection = () => {
    if (!messageBeforeTransform) return null;
    return (
      <MessageBlock title={t('ORIGINAL_MESSAGE')} maxHeight={msgBlockMaxHeight} variant="dashed">
        {messageBeforeTransform}
      </MessageBlock>
    );
  };

  const renderGeneratedTextSection = () => {
    if (isLoading) {
      return (
        <Box sx={{ mt: 2, mb: 2 }}>
          <Skeleton variant="text" width="100%" height={24} sx={{ mb: 1 }} />
          <Skeleton variant="text" width="90%" height={24} sx={{ mb: 1 }} />
          <Skeleton variant="text" width="85%" height={24} />
        </Box>
      );
    }

    if (!generatedText) return null;

    return (
      <MessageBlock
        title={messageBeforeTransform ? t('TRANSFORM_MESSAGE') : undefined}
        maxHeight={msgBlockMaxHeight}
        variant="solid"
      >
        {generatedText}
      </MessageBlock>
    );
  };

  const renderFooter = () => {
    if (!(generatedText || messageBeforeTransform)) return null;

    return (
      <>
        <Divider sx={{ borderStyle: 'dashed', mt: generatedText || isLoading ? 1 : 2 }} />

        <Box
          sx={{
            mt: 1,
            p: 1,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
            minWidth: 0,
          }}
        >
          <Box
            sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap', minWidth: 0 }}
          >
            <CustomButton
              label={loading.recreate ? t('GENERATING') : t('RECREATE')}
              startIcon={
                loading.recreate ? (
                  <CircularProgress size={16} color="inherit" />
                ) : (
                  <Iconify icon="mdi:refresh" width={16} />
                )
              }
              onClickHandler={recreateBtnHandler}
              disabled={!generatedText || isLoading}
              compact={isMobile}
            />

            <CustomButton
              label={
                selectedMenu ? (t(selectedMenuObj(selectedMenu)?.label ?? '') ?? '') : t('REFINE')
              }
              startIcon={
                <Iconify
                  icon={
                    selectedMenu ? (selectedMenuObj(selectedMenu)?.icon ?? '') : 'mynaui:filter'
                  }
                  width={16}
                />
              }
              endIcon={<Iconify icon="mdi:chevron-down" width={16} />}
              onClickHandler={menuActions.onOpen}
              disabled={!generatedText || isLoading}
              compact={isMobile}
            />
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
            {messageBeforeTransform && (
              <CustomButton
                label={t('CANCEL')}
                onClickHandler={cancelBtnHandler}
                compact={isMobile}
                startIcon={<Iconify icon="mdi:close" width={16} />}
              />
            )}
            <CustomButton
              label={messageBeforeTransform ? t('REPLACE') : t('INSERT')}
              onClickHandler={() => {
                insertBtnHandler();
                cancelBtnHandler();
                resetTransformStates();
              }}
              disabled={!generatedText || isLoading}
              compact={isMobile}
              startIcon={<Iconify icon="mdi:check" width={16} />}
            />
          </Box>
        </Box>
      </>
    );
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        p: 1.5,
        boxShadow: 'rgba(0, 0, 0, 0.3) 0px -5px 5px -5px',
        width: '100%',
        minWidth: 0,
        minHeight: 0,

        // Keeps the component stable inside dialogs/panels without hardcoding px
        maxHeight: { xs: '72vh', sm: 'calc(100vh - 30vh)' },
      }}
    >
      {!messageBeforeTransform && renderInput()}

      {/* Scrollable content region */}
      <Box sx={{ flex: '1 1 auto', minHeight: 0, pr: 0.5 }}>
        {renderOriginalMessageSection()}
        {renderGeneratedTextSection()}
      </Box>

      {renderFooter()}

      <ActionMenu
        t={t}
        menuActions={menuActions}
        menuList={updatedMenuList()}
        menuClickHandler={menuClickHandler}
        selectedMenu={selectedMenu}
      />
    </Box>
  );
};
