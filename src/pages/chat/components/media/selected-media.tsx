import Box from '@mui/material/Box';
import { IconButton, Typography } from '@mui/material';

import { useTranslate } from 'src/locales';

import { Image } from 'src/components/image';

import { getFileIconByMimeType } from '../../utils/file-icons';
import { getFileSize, getBase64Info } from '../../utils/file-upload-gsc';

// ----------------------------------------------------------------------
type Props = {
  fileData: any;
  fileName: string;
  handleCancelMedia: () => void;
};

export function SelectedMedia({ fileData, fileName, handleCancelMedia }: Props) {
  const { t } = useTranslate('translation');
  if (!fileData) return null;
  const fileType = getBase64Info(fileData);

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
        alignItems: 'center',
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
      <IconButton
        sx={{
          position: 'absolute',
          top: 10,
          right: 10,
          zIndex: 10000,
          backgroundColor: 'rgba(255, 255, 255, 0.8)',
        }}
        onClick={() => handleCancelMedia()}
      >
        <svg xmlns="http://www.w3.org/2000/svg" width={24} height={24} viewBox="0 0 24 24">
          <path
            fill="currentColor"
            d="M6.4 19L5 17.6l5.6-5.6L5 6.4L6.4 5l5.6 5.6L17.6 5L19 6.4L13.4 12l5.6 5.6l-1.4 1.4l-5.6-5.6z"
          />
        </svg>
      </IconButton>
      <Box
        sx={{
          width: '50%',
          borderRadius: '10px',
          height: '75%',
        }}
      >
        {fileData.includes('image') && (
          <Image
            src={fileData}
            alt="Sent Image"
            sx={{
              width: '100%',
              height: 'inherit',
              display: 'block',
              boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.2)',
              objectFit: 'cover',
              background: '#FFF',
            }}
          />
        )}

        {fileData.includes('video') && (
          <video
            controls
            style={{
              width: '100%',
              height: 'inherit',
              display: 'block',
              boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.2)',
              objectFit: 'cover',
            }}
          >
            <source src={fileData} type="video/mp4" />
            {t('YOUR_BROWSER_DOES_NOT_SUPPORT_THE_VIDEO_TAG')}
          </video>
        )}

        {[
          'application/msword',
          'application/pdf',
          'application/x-zip-compressed',
          'text/javascript',
          'application/vnd.ms-excel',
          'text/html',
          'application/json',
          'audio/mpeg',
          'text/csv',
        ].includes(fileType?.mimeType ?? '') && (
          <Box sx={{ height: 'inherit' }}>
            <Typography
              variant="h6"
              sx={{
                mb: 1,
                textAlign: 'center',
              }}
            >
              {fileName}
            </Typography>
            <Box
              sx={{
                width: '100%',
                height: 'inherit',
                objectFit: 'cover',
                bgcolor: 'rgba(var(--palette-grey-400Channel) / 0.2)',
                textAlign: 'center',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'column',
                borderRadius: 1,
              }}
            >
              <Image
                src={getFileIconByMimeType(fileType?.mimeType)}
                sx={{
                  width: '100px',
                }}
                alt={fileType?.mimeType}
              />

              <Typography
                sx={{
                  fontSize: 32,
                  my: 1,
                  textAlign: 'center',
                  color: 'text.disabled',
                }}
              >
                {t('NO_PREVIEW_AVAILABLE')}
              </Typography>

              <Typography
                sx={{
                  fontSize: 16,
                  my: 1,
                  textAlign: 'center',
                  color: 'text.disabled',
                }}
              >
                {getFileSize(fileType.fileSizeInBytes, t)} -{' '}
                {fileName.split('.').pop()?.toLocaleUpperCase()}
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}
