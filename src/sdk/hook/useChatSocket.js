import { io } from 'socket.io-client';
// src/hooks/useChatSocket.js
import { useRef, useEffect, useCallback } from 'react';

import { API_URL } from 'src/config';

export const useChatSocket = ({ userData, onMessageReceive }) => {
  const socketRef = useRef(null);

  useEffect(() => {
    const conversationId = userData?.conversation?.id || '';
    const token = userData?.clientToken || '';

    if (userData && conversationId && token) {
      const SOCKET_URL = `${API_URL}/${conversationId}?token=${token}`;
      const socket = io(SOCKET_URL, {
        transports: ['websocket'],
      });

      socketRef.current = socket;

      socket.on('connect', () => {});

      socket.on('disconnect', () => {});

      socket.on('livechatmessage.upsert', (message) => {
        onMessageReceive?.(message);
      });
    }

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect();
        // console.log('🧹 Socket disconnected during cleanup');
      }
    };
  }, [userData]);

  const sendMessage = useCallback((message) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit('send-message', message);
    } else {
      console.warn('⚠️ Socket not connected. Message not sent:', message);
    }
  }, []);

  return { sendMessage };
};
