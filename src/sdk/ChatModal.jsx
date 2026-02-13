// import './chatModal.css';

// import { useTranslation } from 'react-i18next';
// import React, { useRef, useState, useEffect, useCallback } from 'react';

// import { Box, Button, Typography, useTheme } from '@mui/material';

// import { Iconify } from 'src/components/iconify';

// import SDKForm2 from './components/SDKForm2';
// import MessageTextInput from './components/MessageTextInput';

// const ChatModal = ({ authToken, tenantId, welcomeTagline, welcomeTitle }) => {
//   const [isOpen, setIsOpen] = useState(false);
//   const [isBtnDisabled, setIsBtnDisabled] = useState(true);
//   const [userData, setUserData] = useState(() => localStorage.getItem('userdata'));
//   const [message, setMessage] = useState('');
//   const imageUrl = `https://core360s.com/wp-content/uploads/2025/03/cropped-Original-Wight-Background-Collapsed.png`;
//   const theme = useTheme();
//   const isRTL = theme.direction === 'rtl';

//   // Optional UI references
//   // const fileSelecetRef = useRef(null);

//   // Fake or default flags (if needed for MessageTextInput)
//   const isRecentMessage = true;
//   const selectedTemplate = null;
//   const TamplateDiaLog = { onTrue: () => {}, value: false }; // Placeholder for template dialog logic

//   useEffect(() => {
//     const interval = setInterval(() => {
//       const data = localStorage.getItem('userdata');
//       if (data !== userData) {
//         setUserData(data);
//       }
//     }, 500);
//     return () => clearInterval(interval);
//   }, [userData]);

//   useEffect(() => {
//     setIsBtnDisabled(!userData);
//   }, [userData]);

//   // const handleAttach = useCallback(() => {
//   //   if (fileSelecetRef.current) {
//   //     fileSelecetRef.current.click();
//   //   }
//   // }, []);

//   const handleChangeFile = (fileData) => {
//     console.log('File selected:', fileData);
//     // TODO: Attach or upload file logic
//   };

//   const handleSend = () => {
//     if (!message.trim()) return;
//     console.log('Sending message:', message);
//     // TODO: Call backend/message dispatcher here
//     setMessage('');
//   };

//   return (
//     <>
//       <Button className="chat-launch-button" onClick={() => setIsOpen(true)} size="medium">
//         <img alt="Chat icon" src={imageUrl} width="40" height="40" />
//       </Button>

//       {isOpen && (
//         <div className="chat-modal-container">
//           <div className="chat-modal">
//             <div className="chat-header">
//               <Box
//                 sx={{
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'space-between',
//                   gap: 1,
//                 }}
//               >
//                 <Box>
//                   <Iconify
//                     className="close-btn"
//                     icon="mingcute:left-line"
//                     sx={{
//                       transform: isRTL ? 'rotate(180deg)' : 'none',
//                       transition: 'transform 0.2s ease',
//                     }}
//                     onClick={() => setIsOpen(false)}
//                     width={20}
//                     height={20}
//                   />
//                 </Box>
//                 <Box>
//                   {/* <Typography variant="h6" sx={{ m: 0, p: 0 }}>
//                     {welcomeTitle ?? 'ABC.com'}
//                   </Typography>
//                   <span>
//                     <Typography variant="caption">Welcome to Live chat!</Typography>
//                   </span> */}
//                   <p style={{ padding: '0px', margin: '0px', fontWeight: 'bold' }}>
//                     {welcomeTitle ?? 'ABC.com'}
//                   </p>
//                   <p style={{ padding: '0px', margin: '0px', fontSize: '12px', color: '#555' }}>
//                     Welcome to Live chat!
//                   </p>
//                 </Box>
//               </Box>
//               <Iconify
//                 className="close-btn"
//                 icon="mingcute:close-line"
//                 onClick={() => setIsOpen(false)}
//                 width={20}
//                 height={20}
//               />
//             </div>

//             <div className="chat-body">
//               {isBtnDisabled ? (
//                 <SDKForm2
//                   setIsBtnDisabled={setIsBtnDisabled}
//                   authToken={
//                     authToken ??
//                     'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjM4ZjYyNTUxLWVkY2UtNGM4Yy1hZTBmLTI1ZjhhM2Y2MmI2MCIsImlhdCI6MTc0ODMyMDI3NCwiZXhwIjoxNzQ4MzYzNDc0fQ.gac6K-aU6G1kRbmkrCWjMo0HG-3jxcykoiWe3RHjz8I'
//                   }
//                   tenantId={tenantId ?? '354d2bd4f0524cdfbeaec9d9f9066b21'}
//                 />
//               ) : (
//                 <div>
//                   <p>{welcomeTagline ?? 'Welcome to Live chat!'}</p>
//                 </div>
//               )}
//             </div>

//             {!isBtnDisabled && (
//               <div className="chat-footer">
//                 <Box
//                   sx={{
//                     width: '100%',
//                     '& .MuiInputBase-root': {
//                       margin: 0,
//                       padding: '10px 3px',
//                       border: '1px solid #e1e1e1',
//                       borderRadius: '4px !important',
//                       height: '100%',
//                       boxShadow: '0 2px 4px 0 rgba(0, 0, 0, 0.2),0 2px 3px 0 rgba(0, 0, 0, 0.19)',
//                       backgroundColor: '#fff',
//                     },
//                   }}
//                 >
//                   <MessageTextInput
//                     message={message}
//                     setMessage={setMessage}
//                     disabled={false}
//                     isRecentMessage={isRecentMessage}
//                     selectedTemplate={selectedTemplate}
//                     handleChangeFile={handleChangeFile}
//                     handleSend={handleSend}
//                     // fileSelecetRef={fileSelecetRef}
//                     TamplateDiaLog={TamplateDiaLog}
//                     // handleAttach={handleAttach}
//                   />
//                 </Box>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default ChatModal;

// import './chatModal.css';

// import React, { useRef, useState, useEffect, useCallback } from 'react';

// import { Box, Button, useTheme } from '@mui/material';

// import { Iconify } from 'src/components/iconify';

// import SDKForm2 from './components/SDKForm2';
// import MessageTextInput from './components/MessageTextInput';

// const ChatModal = ({ authToken, tenantId, welcomeTagline, welcomeTitle }) => {
//   const [isOpen, setIsOpen] = useState(false);
//   const [isBtnDisabled, setIsBtnDisabled] = useState(true);
//   const [userData, setUserData] = useState(() => localStorage.getItem('userdata'));
//   const [message, setMessage] = useState('');
//   const [messages, setMessages] = useState([
//     { from: 'user', text: 'Hello! How can I help you today?' },
//     { from: 'bot', text: 'Hi there! I need assistance with my order.' },
//     { from: 'user', text: 'Sure, I can help with that. Can you provide your order number?' },
//     { from: 'bot', text: 'My order number is 123456.' },
//     { from: 'user', text: 'Thank you! Let me check that for you.' },
//     { from: 'bot', text: 'I appreciate your help!' },
//   ]);
//   const chatMessagesRef = useRef(null);
//   const fileSelecetRef = useRef(null);

//   const imageUrl =
//     'https://core360s.com/wp-content/uploads/2025/03/cropped-Original-Wight-Background-Collapsed.png';
//   const theme = useTheme();
//   const isRTL = theme.direction === 'rtl';

//   const isRecentMessage = true;
//   const selectedTemplate = null;
//   const TamplateDiaLog = { onTrue: () => {}, value: false };

//   // Keep userData in sync
//   useEffect(() => {
//     const interval = setInterval(() => {
//       const data = localStorage.getItem('userdata');
//       if (data !== userData) {
//         setUserData(data);
//       }
//     }, 500);
//     return () => clearInterval(interval);
//   }, [userData]);

//   // Enable button when userData is present
//   useEffect(() => {
//     setIsBtnDisabled(!userData);
//   }, [userData]);

//   // Scroll to latest message
//   const scrollToBottom = () => {
//     if (chatMessagesRef.current) {
//       chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
//     }
//   };

//   useEffect(() => {
//     if (!isBtnDisabled) {
//       setTimeout(scrollToBottom, 100);
//     }
//   }, [isBtnDisabled]);

//   const handleAttach = useCallback(() => {
//     if (fileSelecetRef.current) {
//       fileSelecetRef.current.click();
//     }
//   }, []);

//   const handleChangeFile = (fileData) => {
//     console.log('File selected:', fileData);
//     // TODO: Handle file upload
//   };

//   const handleSend = () => {
//     if (!message.trim()) return;
//     const newMsg = message.trim();
//     console.log('🚀 ~ handleSend ~ newMsg:', newMsg);
//     setMessages((prev) => [...prev, {text:newMsg, from: 'user'}]);
//     setMessage('');
//     setTimeout(scrollToBottom, 50);
//   };

//   return (
//     <>
//       <Button className="chat-launch-button" onClick={() => setIsOpen(true)} size="medium">
//         <img alt="Chat icon" src={imageUrl} width="40" height="40" />
//       </Button>

//       {isOpen && (
//         <div className="chat-modal-container">
//           <div className="chat-modal">
//             {/* HEADER */}
//             <div className="chat-header">
//               <Box
//                 sx={{
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'space-between',
//                   gap: 1,
//                 }}
//               >
//                 <Box>
//                   <Iconify
//                     className="close-btn"
//                     icon="mingcute:left-line"
//                     sx={{
//                       transform: isRTL ? 'rotate(180deg)' : 'none',
//                       transition: 'transform 0.2s ease',
//                     }}
//                     onClick={() => setIsOpen(false)}
//                     width={20}
//                     height={20}
//                   />
//                 </Box>
//                 <Box>
//                   <p style={{ margin: 0, fontWeight: 'bold' }}>{welcomeTitle ?? 'ABC.com'}</p>
//                   <p style={{ margin: 0, fontSize: '12px', color: '#555' }}>
//                     Welcome to Live chat!
//                   </p>
//                 </Box>
//               </Box>
//               <Iconify
//                 className="close-btn"
//                 icon="mingcute:close-line"
//                 onClick={() => setIsOpen(false)}
//                 width={20}
//                 height={20}
//               />
//             </div>

//             {/* BODY */}
//             {isBtnDisabled ? (
//               <div className="chat-body">
//                 <SDKForm2
//                   setIsBtnDisabled={setIsBtnDisabled}
//                   authToken={
//                     authToken ??
//                     'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjM4ZjYyNTUxLWVkY2UtNGM4Yy1hZTBmLTI1ZjhhM2Y2MmI2MCIsImlhdCI6MTc0ODM0MzM2MSwiZXhwIjoxNzQ4Mzg2NTYxfQ.zzFnito4Gffb79wv9ADLjpb8mOKKNs8NUzZAsENROIA'
//                   }
//                   tenantId={tenantId ?? '354d2bd4f0524cdfbeaec9d9f9066b21'}
//                 />
//               </div>
//             ) : (
//               <div
//                 className="chat-body"
//                 ref={chatMessagesRef}
//                 style={{
//                   maxHeight: '300px',
//                   overflowY: 'auto',
//                   padding: '8px',
//                   border: '1px solid #eee',
//                   borderRadius: 4,
//                   backgroundColor: '#f9f9f9',
//                   marginTop: 8,
//                 }}
//               >
//                 {messages.length === 0 && (
//                   <div style={{ color: '#777', fontSize: 14 }}>No messages yet</div>
//                 )}
//                 {console.log({ messages }, 'messages----111')}
//                 {messages.map((msg, index) => {
//                   const { from, text } = msg;
//                   const fromBot = from === 'bot';
//                   return (
//                     <div
//                       key={index}
//                       style={{
//                         marginBottom: 10,
//                         textAlign: fromBot ? 'right' : 'left',
//                         backgroundColor: fromBot ? '#e1e1e1' : '#d1e7dd',
//                         padding: '6px 10px',
//                         borderRadius: 8,
//                         maxWidth: '80%',
//                         marginLeft: fromBot ? 'auto' : undefined,
//                         marginRight: fromBot ? undefined : 'auto',
//                         wordBreak: 'break-word',
//                         fontSize: 14,
//                       }}
//                     >
//                       {text}
//                     </div>
//                   );
//                 })}
//               </div>
//             )}

//             {/* FOOTER */}
//             {!isBtnDisabled && (
//               <div className="chat-footer">
//                 <Box
//                   sx={{
//                     width: '100%',
//                     '& .MuiInputBase-root': {
//                       margin: 0,
//                       padding: '10px 3px',
//                       border: '1px solid #e1e1e1',
//                       borderRadius: '4px !important',
//                       height: '100%',
//                       boxShadow: '0 2px 4px 0 rgba(0, 0, 0, 0.2),0 2px 3px 0 rgba(0, 0, 0, 0.19)',
//                       backgroundColor: '#fff',
//                     },
//                   }}
//                 >
//                   <MessageTextInput
//                     message={message}
//                     setMessage={setMessage}
//                     disabled={false}
//                     isRecentMessage={isRecentMessage}
//                     selectedTemplate={selectedTemplate}
//                     handleChangeFile={handleChangeFile}
//                     handleSend={handleSend}
//                     fileSelecetRef={fileSelecetRef}
//                     TamplateDiaLog={TamplateDiaLog}
//                     handleAttach={handleAttach}
//                   />
//                 </Box>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default ChatModal;

// import './chatModal.css';

// import { Box, Button } from '@mui/material';

// import { Iconify } from 'src/components/iconify';

// import SDKForm2 from './components/SDKForm2';
// import { useChatModal } from './hook/useChatModal';
// import MessageTextInput from './components/MessageTextInput';

// const ChatModal = ({ authToken, tenantId, welcomeTagline, welcomeTitle, websiteToken }) => {

//   console.log({ authToken, tenantId, welcomeTagline, welcomeTitle, websiteToken },"SDK DATA")

//   const {
//     isOpen,
//     setIsOpen,
//     isBtnDisabled,
//     imageUrl,
//     message,
//     setMessage,
//     messages,
//     isRTL,
//     isRecentMessage,
//     selectedTemplate,
//     handleSend,
//     chatMessagesRef,
//     fileSelecetRef,
//     handleAttach,
//     handleChangeFile,
//     TamplateDiaLog,
//     handleContactCreated,
//     isLoading,
//   } = useChatModal({ authToken, tenantId, welcomeTagline, welcomeTitle, websiteToken });

//   return (
//     <>
//       <Button className="chat-launch-button" onClick={() => setIsOpen(true)} size="medium">
//         <img alt="Chat icon" src={imageUrl} width="40" height="40" />
//       </Button>

//       {isOpen && (
//         <div className="chat-modal-container">
//           <div className="chat-modal">
//             {/* HEADER */}
//             <div className="chat-header">
//               <Box
//                 sx={{
//                   display: 'flex',
//                   alignItems: 'center',
//                   justifyContent: 'space-between',
//                   gap: 1,
//                 }}
//               >
//                 <Box>
//                   <Iconify
//                     className="close-btn"
//                     icon="mingcute:left-line"
//                     sx={{
//                       transform: isRTL ? 'rotate(180deg)' : 'none',
//                       transition: 'transform 0.2s ease',
//                     }}
//                     onClick={() => setIsOpen(false)}
//                     width={20}
//                     height={20}
//                   />
//                 </Box>
//                 <Box>
//                   <p style={{ margin: 0, fontWeight: 'bold' }}>{welcomeTitle ?? 'ABC.com'}</p>
//                   <p style={{ margin: 0, fontSize: '12px', color: '#555' }}>
//                     Welcome to Live chat!
//                   </p>
//                 </Box>
//               </Box>
//               <Iconify
//                 className="close-btn"
//                 icon="mingcute:close-line"
//                 onClick={() => setIsOpen(false)}
//                 width={20}
//                 height={20}
//               />
//             </div>

//             {/* BODY */}
//             {isBtnDisabled ? (
//               <div className="chat-body">
//                 <SDKForm2 handleContactCreated={handleContactCreated} isLoading={isLoading} />
//               </div>
//             ) : (
//               <div
//                 className="chat-body"
//                 dir={isRTL ? 'rtl' : 'ltr'}
//                 ref={chatMessagesRef}
//                 style={{
//                   maxHeight: '300px',
//                   overflowY: 'auto',
//                   padding: '8px',
//                   border: '1px solid #eee',
//                   borderRadius: 4,
//                   backgroundColor: '#f9f9f9',
//                   marginTop: 8,
//                 }}
//               >
//                 {messages.length === 0 && (
//                   <div style={{ color: '#777', fontSize: 14 }}>No messages yet</div>
//                 )}
//                 {messages.map((msg, index) => {
//                   const { from, text } = msg;
//                   const fromBot = from === 'bot';
//                   console.log({ messages, fromBot, isRTL }, 'messages----111 575');
//                   return (
//                     <div
//                       key={index}
//                       style={{
//                         marginBottom: 10,
//                         // textAlign: fromBot ? 'left' : 'right',
//                         textAlign: fromBot ? (isRTL ? 'left' : 'right') : isRTL ? 'right' : 'left',
//                         backgroundColor: fromBot ? '#e1e1e1' : '#d1e7dd',
//                         padding: '6px 10px',
//                         borderRadius: 8,
//                         maxWidth: '80%',
//                         marginRight: fromBot
//                           ? isRTL
//                             ? undefined
//                             : 'auto'
//                           : isRTL
//                             ? 'auto'
//                             : undefined,
//                         marginLeft: fromBot
//                           ? isRTL
//                             ? 'auto'
//                             : undefined
//                           : isRTL
//                             ? undefined
//                             : 'auto',
//                         wordBreak: 'break-word',
//                         fontSize: 14,
//                       }}
//                     >
//                       {text}
//                     </div>
//                   );
//                 })}
//               </div>
//             )}

//             {/* FOOTER */}
//             {!isBtnDisabled && (
//               <div className="chat-footer">
//                 <Box
//                   sx={{
//                     width: '100%',
//                     '& .MuiInputBase-root': {
//                       margin: 0,
//                       padding: '10px 3px',
//                       border: '1px solid #e1e1e1',
//                       borderRadius: '4px !important',
//                       height: '100%',
//                       boxShadow: '0 2px 4px 0 rgba(0, 0, 0, 0.2),0 2px 3px 0 rgba(0, 0, 0, 0.19)',
//                       backgroundColor: '#fff',
//                     },
//                   }}
//                 >
//                   <MessageTextInput
//                     message={message}
//                     setMessage={setMessage}
//                     disabled={false}
//                     isRecentMessage={isRecentMessage}
//                     selectedTemplate={selectedTemplate}
//                     handleChangeFile={handleChangeFile}
//                     handleSend={handleSend}
//                     fileSelecetRef={fileSelecetRef}
//                     TamplateDiaLog={TamplateDiaLog}
//                     handleAttach={handleAttach}
//                   />
//                 </Box>
//               </div>
//             )}
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default ChatModal;
// Hover effects removed from all custom styles

import React from 'react';

import { Box, Paper, Button } from '@mui/material';

import { Iconify } from 'src/components/iconify';

import SDKForm2 from './components/SDKForm2';
import { useChatModal } from './hook/useChatModal';
import LiveChatConversation from './components/LiveChatConversation';

const ChatModal = ({
  authToken,
  tenantId,
  welcomeTagline,
  welcomeTitle,
  websiteToken,
  widgetColor,
}) => {
  const {
    isOpen,
    setIsOpen,
    isBtnDisabled,
    imageUrl,
    message,
    setMessage,
    messages,
    isRTL,
    isRecentMessage,
    selectedTemplate,
    handleSend,
    chatMessagesRef,
    fileSelecetRef,
    handleAttach,
    handleChangeFile,
    TamplateDiaLog,
    handleContactCreated,
    isLoading,
    handleCloseChat,
    getContrastYIQ,
  } = useChatModal({ authToken, tenantId, welcomeTagline, welcomeTitle, websiteToken });

  return (
    <>
      {/* Floating Chat Button */}
      <Box
        sx={{
          position: 'fixed',
          bottom: 32,
          right: 32,
          zIndex: '999999999999 !important',
        }}
      >
        <Button
          onClick={() => setIsOpen((prev) => !prev)}
          title={isOpen ? 'Close chat' : 'Chat with us'}
          sx={{
            width: 64,
            height: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: 'unset',
            backgroundColor: getContrastYIQ(widgetColor),
            borderRadius: '50%',
            boxShadow: '0 6px 16px rgba(0,0,0,0.25)', // ✅ button shadow
            p: 0,
          }}
        >
          {isOpen ? (
            <Iconify icon="eva:close-fill" width={28} color={widgetColor} />
          ) : imageUrl ? (
            <Iconify icon="f7-chat-bubble-2-fill" width={28} color={widgetColor} />
          ) : (
            <Iconify icon="solar:chat-round-line-duotone" width={28} color={widgetColor} />
          )}
        </Button>
      </Box>

      {/* Chat Modal */}
      {isOpen && (
        <Box
          sx={{
            position: 'fixed',
            bottom: 100,
            right: 48,
            width: '420px',
            height: '640px',
            transform: 'scale(0.8)',
            transformOrigin: 'bottom right',
            maxHeight: '90vh',
            display: 'flex',
            flexDirection: 'column',
            zIndex: '999999999999 !important',
          }}
        >
          <Paper
            elevation={0}
            sx={{
              height: '100%',
              borderRadius: { xs: 0, sm: '24px' },
              background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
              backdropFilter: 'blur(20px)',
              border: '1px solid rgba(226, 232, 240, 0.8)',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              boxShadow: '0 12px 32px rgba(0, 0, 0, 0.18)', // ✅ modal shadow
            }}
          >
            <Box ref={chatMessagesRef} sx={{ flex: 1, overflow: 'auto' }}>
              {isBtnDisabled ? (
                <Box
                  sx={{
                    flex: 1,
                    padding: '0 24px',
                    height: '100%',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <SDKForm2
                    handleContactCreated={handleContactCreated}
                    isLoading={isLoading}
                    imageUrl={imageUrl}
                    widgetColor={widgetColor}
                    widgetBgColor={getContrastYIQ(widgetColor)}
                  />
                </Box>
              ) : (
                <LiveChatConversation
                  isRTL={isRTL}
                  messages={messages}
                  message={message}
                  setMessage={setMessage}
                  welcomeTitle={welcomeTitle}
                  welcomeTagline={welcomeTagline}
                  isRecentMessage={isRecentMessage}
                  selectedTemplate={selectedTemplate}
                  handleChangeFile={handleChangeFile}
                  handleSend={handleSend}
                  fileSelecetRef={fileSelecetRef}
                  TamplateDiaLog={TamplateDiaLog}
                  handleAttach={handleAttach}
                  setIsOpen={setIsOpen}
                  isBtnDisabled={isBtnDisabled}
                  handleCloseChat={handleCloseChat}
                  widgetColor={widgetColor}
                  widgetBgColor={getContrastYIQ(widgetColor)}
                />
              )}
            </Box>
          </Paper>
        </Box>
      )}
    </>
  );
};

export default ChatModal;
