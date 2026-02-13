import './chatModal.css';

import React from 'react';
import ReactDOM from 'react-dom/client';

import ChatModal from './ChatModal';

// (function () {
//   const rootId = 'chat-agent-sdk-root';
//   if (!document.getElementById(rootId)) {
//     const el = document.createElement('div');
//     el.id = rootId;
//     document.body.appendChild(el);
//   }
//   const authToken = '';
//   const tenantId = '';

//   const root = ReactDOM.createRoot(document.getElementById(rootId));
//   root.render(<ChatModal authToken={authToken} tenantId={tenantId} />);
// })();

// window.chatwootSDK = {
//   run({ websiteToken, baseUrl }) {
//     // Save data to global LiveChat object
//     window.LiveChat = {
//       authToken: websiteToken,
//       tenantId: baseUrl,
//     };

//     const rootId = 'chat-agent-sdk-root';

//     // Avoid rendering multiple times
//     if (!document.getElementById(rootId)) {
//       const el = document.createElement('div');
//       el.id = rootId;
//       document.body.appendChild(el);
//     }

//     const root = ReactDOM.createRoot(document.getElementById(rootId));

//     // Use window.LiveChat to get values and pass to component
//     root.render(
//       <ChatModal
//         authToken={window.LiveChat.authToken}
//         tenantId={window.LiveChat.tenantId}
//       />
//     );
//   },
// };
window.liveChatSDK = {
  run({ authToken, tenantId, welcomeTagline, welcomeTitle, websiteToken, widgetColor }) {
    window.LiveChat = {
      authToken,
      tenantId,
      welcomeTagline,
      welcomeTitle,
      websiteToken,
      widgetColor,
    };

    const rootId = 'chat-agent-sdk-root';

    if (!document.getElementById(rootId)) {
      const el = document.createElement('div');
      el.id = rootId;
      document.body.appendChild(el);
    }

    const root = ReactDOM.createRoot(document.getElementById(rootId));
    root.render(
      React.createElement(ChatModal, {
        authToken,
        tenantId,
        welcomeTagline,
        welcomeTitle,
        websiteToken,
        widgetColor,
      })
    );
  },
};
