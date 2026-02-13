import { Box, useTheme, useMediaQuery } from '@mui/material';

import { useTranslate } from 'src/locales';
import { IPhoneFrame } from 'src/pages/campaign/components/IPhoneFrame';

import { RightDrawer } from 'src/components/right-drawer/RightDrawer';
import WhatsAppTemplates from 'src/components/tamplates/media-with-link';
import LineImagemapTemplates from 'src/components/tamplates/line-template-preview';

type Props = {
  open: boolean;
  onClose: () => void;
  selectedUser?: any;
};

function TamplatePreview({ open, onClose, selectedUser }: Props) {
  const { t } = useTranslate('translation');
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));

  const onCloseHandler = () => {
    onClose();
  };

  return (
    <RightDrawer open={open} onClose={onCloseHandler} title={selectedUser?.name || ''}>
      {/* <WhatsAppTemplates templates={[selectedUser]} /> */}
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 2, alignItems: 'center' }}>
        <IPhoneFrame channelType={selectedUser?.channel?.channelType}>
          {selectedUser?.channel?.channelType === 'WHATSAPP' ? (
            <WhatsAppTemplates templates={[selectedUser]} />
          ) : (
            <LineImagemapTemplates templates={selectedUser} />
          )}
        </IPhoneFrame>
      </Box>
    </RightDrawer>
  );
}

export default TamplatePreview;
