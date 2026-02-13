import React from 'react';

import { Box, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

interface RenderEndAdornmentProps {
  name: string;
  canEdit: boolean;
  isEditing: boolean;
  handleClickEdit: () => void;
  handleClickClose: () => void;
  handlePhoneFieldClick?: () => void;
}

export const RenderEndAdornment: React.FC<RenderEndAdornmentProps> = ({
  name,
  canEdit,
  isEditing,
  handleClickEdit,
  handleClickClose,
  handlePhoneFieldClick,
}) => {
  if (!canEdit) return null;

  if (!isEditing) {
    return (
      <Box sx={{ display: 'flex', gap: 0.5 }}>
        {name === 'phone' && (
          <ActionButton
            icon="material-symbols:call"
            hidden
            onClickHandler={handlePhoneFieldClick}
            color="primary"
          />
        )}

        <ActionButton icon="mdi:edit" hidden onClickHandler={handleClickEdit} />
      </Box>
    );
  }

  return (
    <Box sx={{ display: 'flex', gap: 0.5 }}>
      <ActionButton icon="mdi:close-circle" onClickHandler={handleClickClose} color="error" />

      <ActionButton icon="mdi:check-circle" color="success" />
    </Box>
  );
};

interface ActionButtonProps {
  icon: string;
  hidden?: boolean;
  onClickHandler?: () => void;
  color?: 'primary' | 'secondary' | 'error' | 'success' | 'warning' | 'info' | 'default';
}

const ActionButton: React.FC<ActionButtonProps> = ({
  icon,
  hidden,
  onClickHandler,
  color = 'default',
}) => {
  const isSubmitButton = icon === 'mdi:check-circle';
  const isEditButton = icon === 'mdi:edit';

  return (
    <IconButton
      type={isSubmitButton ? 'submit' : 'button'}
      role={isSubmitButton ? undefined : 'button'}
      tabIndex={isSubmitButton ? undefined : 0}
      component={isSubmitButton ? 'button' : 'span'}
      className={isEditButton ? 'edit-icon-button' : undefined}
      size="small"
      color={color}
      sx={{
        ...(hidden && { display: 'none' }),
        p: 0.5,
        borderRadius: 1,
        transition: (theme) => theme.transitions.create(['background-color', 'color', 'transform']),
        '&:hover': {
          backgroundColor: (theme) =>
            color === 'default'
              ? theme.palette.action.hover
              : (theme.palette as any)[color].lighter || (theme.palette as any)[color].light,
          transform: 'scale(1.1)',
        },
        '&:active': { transform: 'scale(0.95)' },
      }}
      onClick={isSubmitButton ? undefined : onClickHandler}
    >
      <Iconify width={18} icon={icon} />
    </IconButton>
  );
};
