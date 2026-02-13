import { useRef, useState, useEffect, useCallback } from 'react';

import { useTheme } from '@mui/material/styles';

import { API_URL } from 'src/config';

import { useChatSocket } from './useChatSocket';

export const useChatModal = ({
  authToken,
  tenantId,
  welcomeTagline,
  welcomeTitle,
  websiteToken,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isBtnDisabled, setIsBtnDisabled] = useState(true);
  const [userData, setUserData] = useState(null);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([]);
  const chatMessagesRef = useRef(null);

  const fileSelecetRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);

  // const imageUrl = `https://core360s.com/wp-content/uploads/2025/03/cropped-Original-Wight-Background-Collapsed.png`;
  const imageUrl = `https://app.wowchat.co/logo/mini_screen_logo.png`;

  const theme = useTheme();
  const isRTL = theme.direction === 'rtl';
  const isRecentMessage = true;
  const selectedTemplate = null;
  const TamplateDiaLog = { onTrue: () => {}, value: false };

  const { sendMessage } = useChatSocket({
    userData,
    onMessageReceive: (msg) => {
      setMessages((prev) => [
        ...prev,
        { from: msg.messageType === 'INBOUND' ? 'user' : 'bot', text: msg.text },
      ]);
    },
  });

  const scrollToBottom = () => {
    if (chatMessagesRef.current) {
      chatMessagesRef.current.scrollTop = chatMessagesRef.current.scrollHeight;
    }
  };

  // useEffect(() => {
  //   setIsBtnDisabled(!userData);
  // }, [userData]);

  useEffect(() => {
    if (!isBtnDisabled) setTimeout(scrollToBottom, 100);
  }, [isBtnDisabled]);

  useEffect(() => {
    if (isOpen && !isBtnDisabled) setTimeout(scrollToBottom, 100);
  }, [isOpen]);

  useEffect(() => {
    setTimeout(scrollToBottom, 100);
  }, [messages.length]);

  // Restore from localStorage on initial load
  useEffect(() => {
    const savedUser = localStorage.getItem('chatUser');
    const savedMessages = localStorage.getItem('chatMessages');

    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        const config = parsedUser?.channel?.LiveChatConfig?.[0];

        if (config?.websiteToken !== websiteToken || parsedUser?.contact?.tenantId !== tenantId) {
          handleCloseChat();
        } else {
          setUserData(parsedUser);
          setIsBtnDisabled(false);
        }
      } catch (error) {
        console.error('Error parsing chatUser from localStorage:', error);
        handleCloseChat();
      }
    }

    if (savedMessages) {
      try {
        const parsedUser = JSON.parse(savedUser);
        const config = parsedUser?.channel?.LiveChatConfig?.[0];

        if (config?.websiteToken !== websiteToken || parsedUser?.contact?.tenantId !== tenantId) {
          handleCloseChat();
        } else {
          setMessages(JSON.parse(savedMessages));
        }
      } catch (error) {
        console.error('Error parsing chatUser from localStorage:', error);
        handleCloseChat();
      }
    }
  }, []);

  // useEffect(() => {
  //   const handleBeforeUnload = () => {
  //     localStorage.removeItem('chatUser');
  //     localStorage.removeItem('chatMessages');
  //   };

  //   window.addEventListener('beforeunload', handleBeforeUnload);

  //   return () => {
  //     window.removeEventListener('beforeunload', handleBeforeUnload);
  //   };
  // }, []);

  // Save userData to localStorage when it updates
  useEffect(() => {
    if (userData) {
      localStorage.setItem('chatUser', JSON.stringify(userData));
    }
  }, [userData]);

  // Save messages to localStorage when they update (non-empty only)
  useEffect(() => {
    if (messages?.length > 0) {
      localStorage.setItem('chatMessages', JSON.stringify(messages));
    }
  }, [messages]);

  const handleContactCreated = async (contactPayload) => {
    const data = {
      websiteToken: websiteToken ?? '',
      name: contactPayload?.firstName + ' ' + contactPayload?.lastName,
      email: contactPayload.email,
      text: contactPayload?.discription || 'Hii',
      messageType: 'INBOUND',
    };
    setIsLoading(true);
    try {
      const response = await fetch(`${API_URL}/livechat/webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          tenantid: tenantId ?? '354d2bd4f0524cdfbeaec9d9f9066b21',
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error('Failed to create/fetch contact');
      const contact = await response.json();

      const firstMessage = data?.text ?? 'Hii!';
      setMessages((prev) => [...prev, { text: firstMessage, from: 'user' }]);
      setUserData(contact?.data);
      setIsBtnDisabled(false);
      setIsLoading(false);
    } catch (error) {
      console.error('Error in handleContactCreated:', error);

      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    if (!message.trim()) return;
    const newMsg = message.trim();

    const data = {
      websiteToken,
      text: newMsg,
      messageType: 'INBOUND',
      conversationId: userData?.conversation?.id || '---',
      clientToken: userData?.clientToken || '',
      eventType: 'livechatmessage.upsert',
    };

    try {
      const response = await fetch(`${API_URL}/livechat/webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          tenantid: tenantId ?? '',
        },
        body: JSON.stringify(data),
      });

      setMessage('');

      if (!response.ok) throw new Error('Failed to send message');
      await response.json();

      setTimeout(scrollToBottom, 50);
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleAttach = useCallback(() => {
    fileSelecetRef.current?.click();
  }, []);

  const handleChangeFile = (fileData) => {
    console.log('File selected:', fileData);
  };
  const handleCloseChat = () => {
    localStorage.removeItem('chatUser');
    localStorage.removeItem('chatMessages');
    setMessages([]);
    setUserData(null);
    setIsBtnDisabled(true);
  };

  function getContrastYIQ(hexcolor) {
    if (!hexcolor) return '#000'; // default to black if no color
    hexcolor = hexcolor.replace('#', '');
    if (hexcolor.length === 3) {
      hexcolor = hexcolor
        .split('')
        .map((c) => c + c)
        .join('');
    }
    const r = parseInt(hexcolor.substr(0, 2), 16);
    const g = parseInt(hexcolor.substr(2, 2), 16);
    const b = parseInt(hexcolor.substr(4, 2), 16);
    const yiq = (r * 299 + g * 587 + b * 114) / 1000;
    return yiq >= 128 ? '#000' : '#fff'; // black text on light bg, white on dark bg
  }

  return {
    isOpen,
    setIsOpen,
    isBtnDisabled,
    setIsBtnDisabled,
    imageUrl,
    userData,
    handleContactCreated,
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
    isLoading,
    handleCloseChat,
    getContrastYIQ,
  };
};
