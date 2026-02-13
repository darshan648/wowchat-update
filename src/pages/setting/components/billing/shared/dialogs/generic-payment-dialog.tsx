// import React, { useEffect, useRef } from 'react';

// import { Box, Dialog, DialogContent, DialogTitle, IconButton } from '@mui/material';

// import { Iconify } from 'src/components/iconify';

// interface PaymentDialogProps {
//   open: boolean;
//   onClose: () => void;
//   amount: number; // in halalas
//   description: string;
// }

// declare global {
//   interface Window {
//     Moyasar: any;
//   }
// }

// const PaymentDialog: React.FC<PaymentDialogProps> = ({ open, onClose, amount, description }) => {
//   console.log('🚀 ~ PaymentDialog ~ amount:', amount);
//   const formRef = useRef<HTMLDivElement>(null);

//   useEffect(() => {
//     if (!open) return;

//     // ✅ Add Moyasar CSS
//     const link = document.createElement('link');
//     link.rel = 'stylesheet';
//     link.href = 'https://cdn.moyasar.com/mpf/1.7.3/moyasar.css';
//     document.head.appendChild(link);

//     // ✅ Add Moyasar script
//     const script = document.createElement('script');
//     script.src = 'https://cdn.moyasar.com/mpf/1.7.3/moyasar.js';
//     script.async = true;

//     script.onload = () => {
//       if (window.Moyasar && formRef.current) {
//         window.Moyasar.init({
//           element: formRef.current,
//           amount,
//           currency: 'SAR',
//           description,
//           publishable_api_key: 'pk_test_1pbnnDJXQSUEwTF5MhjAhr5841MJHTa5cb2hrdsZ',
//           callback_url: 'http://localhost:8081/setting/billing',
//           methods: ['creditcard', 'stcpay'],
//           on_completed: (payment: any) => {
//             console.log('✅ Payment Completed:', payment);
//             onClose();
//           },
//           on_failed: (error: any) => {
//             console.error('❌ Payment Failed:', error);
//           },
//         });
//       }
//     };

//     document.body.appendChild(script);

//     // eslint-disable-next-line consistent-return
//     return () => {
//       document.body.removeChild(script);
//       document.head.removeChild(link);
//     };
//   }, [open, amount, description, onClose]);

//   return (
//     <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
//       <DialogTitle>
//         Payment
//         <IconButton
//           aria-label="close"
//           onClick={onClose}
//           sx={{ position: 'absolute', right: 8, top: 8 }}
//         >
//           <Iconify icon="material-symbols:close" />
//         </IconButton>
//       </DialogTitle>
//       <DialogContent>
//         <Box sx={{ py: 3 }}>
//           <div ref={formRef} />
//         </Box>
//       </DialogContent>
//     </Dialog>
//   );
// };

// export default PaymentDialog;

import React, { useEffect, useRef, useState } from 'react';

import { Box, Dialog, DialogContent, DialogTitle, IconButton, Button } from '@mui/material';

import { Iconify } from 'src/components/iconify';

interface PaymentDialogProps {
  open: boolean;
  onClose: () => void;
  amount: number; // in halalas
  description: string;
}

declare global {
  interface Window {
    Moyasar: any;
  }
}

export const PaymentDialog: React.FC<PaymentDialogProps> = ({
  open,
  onClose,
  amount,
  description,
}) => {
  const formRef = useRef<HTMLDivElement>(null);
  const [show3DS, setShow3DS] = useState(false);
  const [threeDSUrl, setThreeDSUrl] = useState('');

  useEffect(() => {
    if (!open) return;

    // Add Moyasar CSS
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://cdn.moyasar.com/mpf/1.7.3/moyasar.css';
    document.head.appendChild(link);

    // Add Moyasar script
    const script = document.createElement('script');
    script.src = 'https://cdn.moyasar.com/mpf/1.7.3/moyasar.js';
    script.async = true;

    script.onload = () => {
      if (window.Moyasar && formRef.current) {
        window.Moyasar.init({
          element: formRef.current,
          amount,
          currency: 'SAR',
          description,
          publishable_api_key: 'pk_test_1pbnnDJXQSUEwTF5MhjAhr5841MJHTa5cb2hrdsZ',
          callback_url: 'http://localhost:8081/setting/billing',
          methods: ['creditcard', 'stcpay'],
          on_completed: (payment: any) => {
            setShow3DS(false);
            // onClose();
          },
          on_failed: (error: any) => {
            console.error('❌ Payment Failed:', error);
            setShow3DS(false);
          },
          on_redirect: (url: string) => {
            // Show 3DS iframe inside the dialog
            setThreeDSUrl(url);
            setShow3DS(true);
          },
        });
      }
    };

    document.body.appendChild(script);

    // eslint-disable-next-line consistent-return
    return () => {
      document.body.removeChild(script);
      document.head.removeChild(link);
    };
  }, [open, amount, description, onClose]);

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>
        Payment
        <IconButton
          aria-label="close"
          onClick={onClose}
          sx={{ position: 'absolute', right: 8, top: 8 }}
        >
          <Iconify icon="material-symbols:close" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Box sx={{ py: 3 }}>
          {!show3DS && <div ref={formRef} />}
          {show3DS && (
            <Box sx={{ width: '100%', height: '600px' }}>
              <iframe
                src={threeDSUrl}
                title="3D Secure Authentication"
                width="100%"
                height="100%"
                style={{ border: 'none' }}
              />
              <Button variant="contained" sx={{ mt: 2 }} onClick={() => setShow3DS(false)}>
                Cancel 3D Secure
              </Button>
            </Box>
          )}
        </Box>
      </DialogContent>
    </Dialog>
  );
};
