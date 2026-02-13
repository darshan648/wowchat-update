import { useEffect, useRef, useState } from 'react';

import { Dialog, DialogContent, DialogTitle } from '@mui/material';

type PaymentPopupProps = {
  open: boolean;
  transactionUrl?: string;
  onClose: () => void;
  onResult: (data: { id: string; status: string }) => void;
};

export default function PaymentPopup({
  open,
  transactionUrl,
  onClose,  
  onResult,
}: PaymentPopupProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(open);

  useEffect(() => setIsDialogOpen(open), [open]);

  const handleClose = () => {
    setIsDialogOpen(false);
    onClose();
  };

  /** Listen to postMessage from iframe (optional, if Moyasar supports) */

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Check origin

      const { id, status, type } = event.data;
      if (type === 'payment_result' && id && status) {
        onResult({ id, status });
        handleClose();
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [onResult]);

  return (
    <Dialog
      open={isDialogOpen}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      PaperProps={{ sx: { height: '80vh' } }}
    >
      <DialogTitle>Complete Payment</DialogTitle>
      <DialogContent sx={{ p: 0, height: '100%' }}>
        {transactionUrl && (
          <iframe
            ref={iframeRef}
            src={transactionUrl}
            title="Payment"
            style={{
              width: '100%',
              height: '100%',
              border: 'none',
              visibility: isDialogOpen ? 'visible' : 'hidden',
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
