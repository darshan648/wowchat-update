import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Tooltip, IconButton } from '@mui/material';

import { truncateText } from 'src/pages/chat/utils/text-formatting';
import { getFileIconByExtension } from 'src/pages/chat/utils/file-icons';

import { Image } from 'src/components/image';
import { Iconify } from 'src/components/iconify';

interface VideoThumbnailProps {
  msg: any;
}

export const OtherMedia: React.FC<VideoThumbnailProps> = ({ msg }) => {
  const handleDownload = (fileUrl: string, fileName: string) => {
    const newTab = window.open(fileUrl, '_blank');
    if (newTab) {
      newTab.focus();
    }
  };

  return (
    <Box
      sx={{
        width: '300px',
        display: 'flex',
        borderBottom: '1px solid var(--components-divider, rgba(145, 158, 171, 0.20))',
        background: 'var(--background-paper, #FFF)',
        p: 2,
        alignItems: 'center',
        borderTopLeftRadius: 'var(--radius-15, 12px)',
        borderTopRightRadius: 'var(--radius-15, 12px)',
        mb: 1,
        justifyContent: 'space-between',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center' }}>
        <Box>
          <Image
            src={getFileIconByExtension(msg?.fileName?.split('.').pop())}
            sx={{
              maxWidth: '50px',
              width: '40px',
              height: '40px',
            }}
            alt={msg.fileType}
          />
        </Box>

        <Box sx={{ mx: 1 }}>
          <Tooltip title={msg.fileName}>
            <Typography sx={{ fontSize: '14px' }}>{truncateText(msg?.fileName, 22)}</Typography>
          </Tooltip>
          <Typography sx={{ fontSize: '12px' }}>{msg?.fileName?.split('.').pop()}</Typography>
        </Box>
      </Box>
      <Box>
        <IconButton onClick={() => handleDownload(msg?.fileUrl, msg.fileName)}>
          <Iconify icon="material-symbols:download" width={24} />
        </IconButton>
      </Box>
    </Box>
  );
};
