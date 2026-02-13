import EmojiPicker from 'emoji-picker-react';
import React, { useState, useEffect } from 'react';

import {
  Box,
  Card,
  Menu,
  Chip,
  Link,
  Popover,
  MenuItem,
  TextField,
  Typography,
  IconButton,
  CardContent,
  ListItemIcon,
  ListItemText,
} from '@mui/material';

import { useTranslate } from 'src/locales';

import { Iconify } from 'src/components/iconify';

import type { StageCardProps } from '../types/lifecycle.types';

const StageCard: React.FC<StageCardProps> = ({
  stage,
  stageNumber,
  section,
  onDragStart,
  onDragOver,
  onDrop,
  onUpdateStage,
  onDeleteStage,
  onSetAsDefault,
  onStageChange,
}) => {
  const [showDescription, setShowDescription] = useState(false);
  const [menuAnchor, setMenuAnchor] = useState<HTMLElement | null>(null);
  const [emojiAnchor, setEmojiAnchor] = useState<HTMLElement | null>(null);
  const [title, setTitle] = useState(stage.name);
  const [description, setDescription] = useState(stage.description || '');
  const [emoji, setEmoji] = useState(stage.emoji || ' ');
  const { t } = useTranslate('translation');

  const menuOpen = Boolean(menuAnchor);
  const emojiPickerOpen = Boolean(emojiAnchor);

  useEffect(() => {
    setTitle(stage.name);
    setDescription(stage.description || '');
    setEmoji(stage.emoji || ' ');
  }, [stage]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    onUpdateStage(stage.id, { name: newTitle });
    onStageChange();
  };

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDesc = e.target.value;
    setDescription(newDesc);
    onUpdateStage(stage.id, { description: newDesc });
    onStageChange();
  };

  const handleEmojiClick = (event: React.MouseEvent<HTMLElement>) => {
    setEmojiAnchor(event.currentTarget);
  };

  const handleEmojiClose = () => setEmojiAnchor(null);

  const handleEmojiSelect = (emojiData: any) => {
    const selectedEmoji = emojiData.emoji;
    setEmoji(selectedEmoji);
    onUpdateStage(stage.id, { emoji: selectedEmoji });
    onStageChange();
    handleEmojiClose();
  };

  const getStageLabel = () => {
    if (stage.default && section === 'ACTIVE') {
      return (
        <Chip
          label={t('DEFAULT_STAGE')}
          size="small"
          icon={<Iconify icon="mdi:star" width={14} />}
          sx={{
            backgroundColor: 'primary.lighter',
            color: 'primary.dark',
            fontWeight: 500,
            fontSize: '0.75rem',
            height: '24px',
            '& .MuiChip-icon': { color: 'primary.dark', ml: 0.5 },
          }}
        />
      );
    }
    return null;
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) =>
    setMenuAnchor(event.currentTarget);
  const handleMenuClose = () => setMenuAnchor(null);

  const handleSetAsDefault = () => {
    if (section === 'ACTIVE') {
      onSetAsDefault(stage.id);
    }
    handleMenuClose();
  };

  const handleDelete = () => {
    onDeleteStage(stage.id);
    handleMenuClose();
  };

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>) => {
    onDragStart(e, stage.id);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    onDrop(e, stage.id);
  };

  return (
    <Card
      draggable
      onDragStart={handleDragStart}
      onDragOver={onDragOver}
      onDrop={handleDrop}
      sx={{
        mb: 2,
        border: '1px solid',
        borderColor: 'grey.300',
        borderRadius: 2,
        boxShadow: '0 1px 2px rgba(0,0,0,0.08)',
        transition: 'all 0.2s ease',
        cursor: 'grab',
        backgroundColor: 'background.paper',
        '&:hover': {
          transform: 'translateY(-2px)',
          boxShadow: '0 4px 14px rgba(0,0,0,0.12)',
          borderColor: 'primary.main',
        },
        '&:active': { cursor: 'grabbing' },
      }}
    >
      <CardContent sx={{ p: '14px 18px !important', position: 'relative' }}>
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 2 }}>
          <IconButton
            sx={{ cursor: 'grab', mt: '4px', color: 'grey.500', '&:hover': { color: 'grey.700' } }}
            size="small"
          >
            <Iconify icon="mdi:drag" width={20} />
          </IconButton>

          <Box
            onClick={handleEmojiClick}
            sx={{
              width: 42,
              height: 42,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: 'grey.100',
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'grey.300',
              flexShrink: 0,
              cursor: 'pointer',
              fontSize: '26px',
              transition: 'all 0.2s',
              '&:hover': {
                backgroundColor: 'grey.200',
                borderColor: 'primary.main',
              },
            }}
          >
            {emoji}
          </Box>

          <Box sx={{ flexGrow: 1 }}>
            {stageNumber && (
              <Typography variant="caption" sx={{ color: 'grey.600', fontWeight: 600 }}>
                {t('STAGE')} {stageNumber}
              </Typography>
            )}

            <TextField
              fullWidth
              size="small"
              value={title}
              onChange={handleTitleChange}
              placeholder={t('STAGE_NAME')}
              sx={{
                mt: 0.5,
              }}
            />

            <Box sx={{ mt: 1 }}>
              {!showDescription ? (
                <Link component="button" variant="body2" onClick={() => setShowDescription(true)}>
                  {t('SHOW_DESCRIPTION')}
                </Link>
              ) : (
                <>
                  <TextField
                    fullWidth
                    multiline
                    minRows={2}
                    value={description}
                    onChange={handleDescriptionChange}
                    placeholder={t('STAGE_DESCRIPTION')}
                    size="small"
                    sx={{
                      mb: 1,
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 0,
                        backgroundColor: 'grey.50',
                        '& fieldset': { borderColor: 'grey.300' },
                        '&:hover fieldset': { borderColor: 'grey.500' },
                        '&.Mui-focused fieldset': { borderColor: 'primary.main', borderWidth: 2 },
                      },
                    }}
                  />
                  <Link
                    component="button"
                    variant="body2"
                    onClick={() => setShowDescription(false)}
                  >
                    {t('HIDE_DESCRIPTION')}
                  </Link>
                </>
              )}
            </Box>
          </Box>

          {getStageLabel()}

          <IconButton
            onClick={handleMenuClick}
            size="small"
            sx={{ color: 'grey.600', ml: 1, mt: '4px', '&:hover': { bgcolor: 'grey.200' } }}
          >
            <Iconify icon="mdi:dots-vertical" width={20} />
          </IconButton>
        </Box>

        <Popover
          open={emojiPickerOpen}
          anchorEl={emojiAnchor}
          onClose={handleEmojiClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
          transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        >
          <EmojiPicker onEmojiClick={handleEmojiSelect} />
        </Popover>

        <Menu anchorEl={menuAnchor} open={menuOpen} onClose={handleMenuClose}>
          {section === 'ACTIVE' && !stage.default && (
            <MenuItem onClick={handleSetAsDefault}>
              <ListItemIcon sx={{ p: 0, m: 0 }}>
                <Iconify icon="mdi:star" width={20} />
              </ListItemIcon>
              <ListItemText>{t('SET_DEFAULT')}</ListItemText>
            </MenuItem>
          )}

          {section === 'ACTIVE' && stage.default && (
            <MenuItem disabled>
              <ListItemIcon sx={{ p: 0, m: 0 }}>
                <Iconify icon="mdi:star" width={20} />
              </ListItemIcon>
              <ListItemText>{t('DEFAULT_STAGE')}</ListItemText>
            </MenuItem>
          )}

          <MenuItem
            onClick={!stage.default ? handleDelete : undefined}
            disabled={stage.default}
            sx={{ color: stage.default ? 'text.disabled' : 'error.main' }}
          >
            <ListItemIcon sx={{ p: 0, m: 0 }}>
              <Iconify
                icon="mdi:delete-outline"
                width={20}
                sx={{ color: stage.default ? 'text.disabled' : 'error.main' }}
              />
            </ListItemIcon>
            <ListItemText>
              {stage.default ? t('NOT_DELETE_DEFAULT_STAGE') : t('DELETE')}
            </ListItemText>
          </MenuItem>
        </Menu>
      </CardContent>
    </Card>
  );
};

export default StageCard;
