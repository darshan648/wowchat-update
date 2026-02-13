import Box from '@mui/material/Box';
import { IconButton } from '@mui/material';

import LineTemplates from 'src/components/tamplates/line-template-preview';

type Props = {
  selectedTemplate: any;
  handleCancelTemplate: () => void;
};

export function LineSelectedTemplate({ selectedTemplate, handleCancelTemplate }: Props) {
  return (
    <Box
      sx={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: '56px',
        background: 'var(--palette-background-neutral)',
        zIndex: 999,
        pointerEvents: 'auto',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        justifyContent: 'center',
        alignItems: { xs: 'stretch', md: 'center' },
        gap: 2,
        p: 2,
        overflow: 'auto',
        height: '100%',
        '&::-webkit-scrollbar': { width: '8px' },
        '&::-webkit-scrollbar-track': { background: '#f1f1f1' },
        '&::-webkit-scrollbar-thumb': { background: '#888', borderRadius: '4px' },
        '&::-webkit-scrollbar-thumb:hover': { background: '#555' },
      }}
    >
      {/* Close Button */}
      <IconButton
        sx={{
          position: 'absolute',
          top: { xs: 8, sm: 16 },
          right: { xs: 8, sm: 16 },
          zIndex: 1000,
          backgroundColor: 'rgba(255, 255, 255, 0.9)',
          '&:hover': {
            backgroundColor: 'rgba(255, 255, 255, 1)',
          },
        }}
        onClick={handleCancelTemplate}
        size="small"
      >
        <svg xmlns="http://www.w3.org/2000/svg" width={20} height={20} viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M6.4 19L5 17.6l5.6-5.6L5 6.4L6.4 5l5.6 5.6L17.6 5L19 6.4L13.4 12l5.6 5.6l-1.4 1.4l-5.6-5.6z"
          />
        </svg>
      </IconButton>

      {/* Variable Selector Section */}

      {/* Template Preview Section */}
      <Box
        sx={{
          width: { xs: '100%', md: '50%' },
          height: { xs: 'auto', md: '100%' },
          minHeight: { xs: '300px', md: 'auto' },
          maxHeight: { xs: '50vh', md: '75%' },
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          alignItems: { xs: 'center', md: 'flex-start' },
          mb: 6,
          p: { xs: 1, sm: 2 },
        }}
      >
        <Box
          sx={(theme) => ({
            width: '100%',
            height: '100%',
            flex: 1,
            backgroundColor:
              theme.palette.mode === 'dark'
                ? theme.palette.background.paper
                : theme.palette.common.white,
            color:
              theme.palette.mode === 'dark'
                ? theme.palette.common.white
                : theme.palette.text.primary,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderRadius: 1,
            overflow: 'auto',
            '&::-webkit-scrollbar': { width: '6px' },
            '&::-webkit-scrollbar-track': { background: '#f1f1f1' },
            '&::-webkit-scrollbar-thumb': { background: '#888', borderRadius: '3px' },
            '&::-webkit-scrollbar-thumb:hover': { background: '#555' },
          })}
        >
          <LineTemplates templates={selectedTemplate} />
        </Box>
      </Box>
    </Box>
  );
}
