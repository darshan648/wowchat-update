import type { ReactNode } from 'react';
import type { SxProps } from '@mui/material';
import type { Theme } from '@mui/material/styles';

import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import Divider from '@mui/material/Divider';
import { useTheme } from '@mui/material/styles';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';

import { Iconify } from 'src/components/iconify';

export type RightDrawerProps = {
  open: boolean;
  onClose: () => void;
  width?: number | string;
  title?: ReactNode;
  header?: ReactNode; // custom header overrides title/headerActions
  headerActions?: ReactNode;
  actions?: ReactNode; // footer actions area
  children?: ReactNode;
  PaperSx?: SxProps<Theme>;
  HeaderSx?: SxProps<Theme>;
  ariaLabelledby?: string;
  ariaDescribedby?: string;
};

export function RightDrawer({
  open,
  onClose,
  width = 420,
  title,
  header,
  headerActions,
  actions,
  children,
  PaperSx,
  HeaderSx,
  ariaLabelledby,
  ariaDescribedby,
}: RightDrawerProps) {
  const theme = useTheme();

  // Wrapper to allow ignoring backdrop clicks (and optionally escape key)
  const handleDrawerClose = (
    event: React.SyntheticEvent,
    reason?: 'backdropClick' | 'escapeKeyDown'
  ) => {
    // Ignore backdrop clicks
    if (reason === 'backdropClick') return;
    // If you also want to prevent ESC from closing, uncomment next line:
    // if (reason === 'escapeKeyDown') return;

    // call consumer onClose
    onClose();
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      // IMPORTANT: Drawer passes (event, reason) to onClose. We use reason to ignore backdrop clicks.
      onClose={handleDrawerClose}
      ModalProps={{
        keepMounted: false,
        // If you want to prevent ESC entirely, you can also set this to true:
        // disableEscapeKeyDown: true,
      }}
      PaperProps={{
        sx: [
          {
            bgcolor: 'background.paper',
            width: { xs: '100%', md: width },
            boxShadow: theme.vars.customShadows.z20,
            borderLeft: `1px solid ${theme.vars.palette.divider}`,
            borderRadius: 0,
          },
          ...(Array.isArray(PaperSx) ? (PaperSx ?? []) : [PaperSx]),
        ],
        role: 'dialog',
        'aria-labelledby': ariaLabelledby,
        'aria-describedby': ariaDescribedby,
      }}
      // Optional: prevent pointer events from propagating from the backdrop (extra safety)
      BackdropProps={{
        onClick: (e) => {
          // stop click from bubbling — but onClose will still receive reason === 'backdropClick',
          // so the handler above ensures no-close. This just avoids other listeners running.
          e.stopPropagation();
        },
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: 1 }}>
        {/* Header */}
        <Box
          sx={[
            {
              p: 2.5,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
            },
          ]}
        >
          {header ? (
            header
          ) : (
            <>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {typeof title === 'string' ? (
                  <Typography variant="h6" id={ariaLabelledby}>
                    {title}
                  </Typography>
                ) : (
                  <Box component="div">{title}</Box>
                )}
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                {headerActions}
                <IconButton
                  aria-label="Close"
                  onClick={() => {
                    // explicit close from the close button
                    onClose();
                  }}
                  size="small"
                >
                  <Iconify icon="solar:close-circle-bold" />
                </IconButton>
              </Box>
            </>
          )}
        </Box>
        <Divider />

        {/* Content */}
        <Box sx={{ flex: 1, overflow: 'auto', p: 2.5 }}>{children}</Box>

        {/* Footer actions */}
        {actions && (
          <>
            <Divider />
            <Box sx={{ p: 2.5, display: 'flex', gap: 1, justifyContent: 'flex-end' }}>
              {actions}
            </Box>
          </>
        )}
      </Box>
    </Drawer>
  );
}
