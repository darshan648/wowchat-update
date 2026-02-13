import { Box, Tooltip, Typography, IconButton, ClickAwayListener } from '@mui/material';

import { Iconify } from '../iconify';
import { useFieldEditContext } from './context/FieldEditContext';

interface InfoItemProps {
  fieldName: string;
  icon: string;
  label: string;
  content: React.ReactNode;
}

const InfoItemInner = ({ fieldName, icon, label, content }: InfoItemProps) => {
  const context = useFieldEditContext();
  const isEditing = context?.activeField === fieldName;

  const handleClickAway = () => {
    if (isEditing) {
      context?.setActiveField(null);
    }
  };

  return (
    <ClickAwayListener onClickAway={handleClickAway}>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-start', // Align to top for multi-line layout
          p: 0.75,
          borderRadius: 1.5,
          transition: (theme) =>
            theme.transitions.create(['background-color', 'border-color', 'box-shadow'], {
              duration: theme.transitions.duration.shorter,
            }),
          backgroundColor: (theme) =>
            isEditing
              ? theme.palette.mode === 'light'
                ? 'common.white'
                : 'rgba(255, 255, 255, 0.04)'
              : 'transparent',
          border: '1px solid',
          borderColor: (theme) => (isEditing ? theme.palette.primary.main : 'transparent'),
          boxShadow: (theme: any) =>
            isEditing ? theme.customShadows?.z8 || theme.shadows[1] : 'none',
          '&:hover': {
            backgroundColor: (theme) =>
              !isEditing
                ? theme.palette.mode === 'light'
                  ? 'grey.100'
                  : 'rgba(255, 255, 255, 0.04)'
                : theme.palette.mode === 'light'
                  ? 'common.white'
                  : 'rgba(255, 255, 255, 0.08)',
            borderColor: (theme) =>
              !isEditing
                ? theme.palette.mode === 'light'
                  ? 'grey.300'
                  : 'grey.700'
                : theme.palette.primary.main,
          },
        }}
      >
        {/* Icon Section */}
        <Box sx={{ pt: 0.5 }}>
          <Tooltip title={label} arrow placement="bottom">
            <IconButton
              sx={{
                p: 1,
                mr: 1,
                color: isEditing ? 'primary.main' : 'text.secondary',
                backgroundColor: (theme) =>
                  isEditing
                    ? theme.palette.mode === 'light'
                      ? 'primary.lighter'
                      : 'rgba(0, 167, 111, 0.16)'
                    : theme.palette.mode === 'light'
                      ? 'grey.200'
                      : 'rgba(255, 255, 255, 0.08)',
                borderRadius: 1,
                transition: (theme) => theme.transitions.create(['background-color', 'color']),
                '&:hover': {
                  backgroundColor: (theme) =>
                    isEditing
                      ? theme.palette.mode === 'light'
                        ? 'primary.light'
                        : 'rgba(0, 167, 111, 0.24)'
                      : theme.palette.mode === 'light'
                        ? 'grey.300'
                        : 'rgba(255, 255, 255, 0.12)',
                },
              }}
            >
              <Iconify icon={icon} width={18} />
            </IconButton>
          </Tooltip>
        </Box>

        {/* Label and Content Section */}
        <Box
          sx={{
            flexGrow: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            minHeight: 44, // Match icon button height
          }}
        >
          {label && (
            <Typography
              variant="caption"
              sx={{
                color: 'text.disabled',
                fontWeight: 'fontWeightSemiBold',
                fontSize: '0.75rem',
                mb: 0.25,
                px: 1, // Align with input text padding
                transition: (theme) => theme.transitions.create('color'),
                ...(isEditing && {
                  color: 'primary.main',
                }),
              }}
            >
              {label}
            </Typography>
          )}
          <Box
            sx={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              minHeight: 24,
            }}
          >
            {content}
          </Box>
        </Box>
      </Box>
    </ClickAwayListener>
  );
};

export const renderInfoItem = (
  fieldName: string,
  icon: string,
  label: string,
  content: React.ReactNode
) => <InfoItemInner fieldName={fieldName} icon={icon} label={label} content={content} />;
