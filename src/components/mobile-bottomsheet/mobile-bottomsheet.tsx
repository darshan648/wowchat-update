import { Drawer } from '@mui/material';

export const MobileBottomSheet = ({
  open,
  onClose,
  children,
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) => (
  <Drawer
    anchor="bottom"
    open={open}
    onClose={onClose}
    PaperProps={{
      sx: {
        // minHeight: '50dvh',
        maxHeight: '78dvh',
        height: 'auto',
        display: 'flex',
        flexDirection: 'column',
        borderTopLeftRadius: 16,
        borderTopRightRadius: 16,
        overflow: 'visible',
      },
    }}
  >
    {children}
  </Drawer>
);
