import { Box, IconButton } from '@mui/material';

import { Iconify } from 'src/components/iconify';

// ----------------------------------------------------------------------

type Props = {
  isTextSelected: boolean;
  isEmojiPickerVisible: boolean;
  isRecentMessage: boolean;
  selectedTemplate: any;
  inputRef: any;
  formatSelectedText: (formatType: 'bold' | 'italic' | 'strikethrough') => void;
};

export function FormattingToolbar({
  isTextSelected,
  isEmojiPickerVisible,
  isRecentMessage,
  selectedTemplate,
  inputRef,
  formatSelectedText,
}: Props) {
  if (!isTextSelected || isEmojiPickerVisible || !isRecentMessage || selectedTemplate) {
    return null;
  }

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        mb: 1,
        position: 'absolute',
        bottom: (inputRef.current?.getBoundingClientRect().height || 0) + 65,
        left: 25,
        zIndex: 99999,
      }}
    >
      <IconButton
        onClick={() => formatSelectedText('bold')}
        sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}
      >
        <Iconify icon="carbon:text-bold" />
      </IconButton>
      <IconButton
        onClick={() => formatSelectedText('italic')}
        sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}
      >
        <Iconify icon="carbon:text-italic" />
      </IconButton>
      <IconButton
        onClick={() => formatSelectedText('strikethrough')}
        sx={{ backgroundColor: 'rgba(0, 0, 0, 0.04)' }}
      >
        <Iconify icon="carbon:text-strikethrough" />
      </IconButton>
    </Box>
  );
}
