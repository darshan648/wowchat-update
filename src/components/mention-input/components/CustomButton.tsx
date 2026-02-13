import { alpha, Button, Tooltip, useTheme, IconButton } from '@mui/material';

interface CustomButtonProps {
  type?: 'button' | 'submit' | 'reset';
  label: string;
  disabled?: boolean;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
  onClickHandler?: React.MouseEventHandler<HTMLButtonElement>;
  compact?: boolean;
}

export const CustomButton = ({
  type = 'button',
  label = '',
  disabled = false,
  startIcon = undefined,
  endIcon = undefined,
  onClickHandler = () => {},
  compact = false,
}: CustomButtonProps) => {
  const theme = useTheme();

  // Mobile Version
  if (compact) {
    return (
      <Tooltip title={label ?? ''} placement="top">
        <span>
          <IconButton
            disabled={disabled}
            onClick={onClickHandler}
            sx={{
              width: 32,
              height: 32,
              borderRadius: 2,
              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
              color: theme.palette.common.white,
              transition: 'all 0.3s ease',
              '& svg': { width: 16, height: 16 },
              '&:hover:not(:disabled)': {
                transform: 'translateY(-2px)',
                background: `linear-gradient(135deg, ${theme.palette.primary.dark}, ${theme.palette.primary.main})`,
              },
              '&:disabled': {
                background: alpha(theme.palette.text.disabled, 0.2),
                color: alpha(theme.palette.text.disabled, 0.5),
                transform: 'none',
              },
            }}
          >
            {startIcon}
          </IconButton>
        </span>
      </Tooltip>
    );
  }

  return (
    <Button
      type={type}
      size="small"
      startIcon={startIcon}
      endIcon={endIcon}
      disabled={disabled}
      onClick={onClickHandler}
      sx={{
        textTransform: 'none',
        fontSize: '0.75rem',
        height: { xs: 30, sm: 28 },
        px: { xs: 1, sm: 1.25 },
        minWidth: { xs: 0, sm: 70 },
        whiteSpace: 'nowrap',
        flexShrink: 0,
      }}
    >
      {label}
    </Button>
  );
};
