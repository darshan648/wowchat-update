import { Backdrop, CircularProgress } from '@mui/material';

// ----------------------------------------------------------------------

type Props = {
  isRadius?: boolean;
};

export function AuthLoader({ isRadius = true }: Props) {
  return (
    <Backdrop
      open
      sx={{
        position: 'absolute',
        inset: 0,
        color: '#fff',
        ...(isRadius && { borderRadius: 2 }),
        zIndex: (theme) => theme.zIndex.drawer + 1,
      }}
    >
      <CircularProgress color="inherit" />
    </Backdrop>
  );
}
