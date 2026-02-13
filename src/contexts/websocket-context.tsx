import React, { useState, useEffect, useContext, useCallback, createContext } from 'react';

import { getAccessTokenLS } from 'src/utils/localStorageUtils';

import { WebSocketService } from '../services/websocket-service';

import type { ConnectionStatus } from '../services/websocket-service';

interface WebSocketContextValue {
  ws: WebSocketService;
  status: ConnectionStatus;
  subscribe: (eventType: string, handler: (...args: any[]) => void) => () => void;
  send: (data: any) => void;
}

const WebSocketContext = createContext<WebSocketContextValue | null>(null);

export const useWebSocket = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocket must be used within WebSocketProvider');
  }
  return context;
};

interface WebSocketProviderProps {
  url: string;
  children: React.ReactNode;
}

export const WebSocketProvider: React.FC<WebSocketProviderProps> = ({ url, children }) => {
  const [ws] = useState(() => new WebSocketService({ url }));
  const [status, setStatus] = useState<ConnectionStatus>('disconnected');

  // New state to track current connection params
  const [connectionParams, setConnectionParams] = useState<{
    token: string;
    tenantId: string;
  } | null>(null);

  useEffect(() => {
    // Poll for token changes or use an auth context if available.
    // Since we are at the top level, we might not have access to AuthContext if this provider is outside it.
    // However, App.tsx shows WebSocketProvider is INSIDE AuthProvider.
    // So we can use useAuthContext if we import it, or just check localStorage.
    // Checking localStorage is often simpler for the socket connection to avoid circular deps or context issues.

    const checkAuth = () => {
      const token = getAccessTokenLS(); // Using getAccessTokenLS util
      if (!token) return null;

      try {
        // We need to decode to get tenantId.
        // Assuming simple decode works or we need to import `jwtDecode` from auth utils.
        // Let's use a dynamic import or assuming the standard JWT structure where payload is part 2.
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
          window
            .atob(base64)
            .split('')
            .map(function (c) {
              return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            })
            .join('')
        );
        const decoded = JSON.parse(jsonPayload);

        // Adjust this field name based on actual token structure.
        // Common names: tenantId, tenant_id, realm_id.
        // Provided docs say: "namespace matching the tenant ID".
        const tenantId = decoded.tenantId || decoded.tenant_id;

        if (token && tenantId) {
          return { token, tenantId };
        }
      } catch (e) {
        console.error('Failed to decode token for WebSocket', e);
      }
      return null;
    };

    const interval = setInterval(() => {
      const params = checkAuth();

      // If params found and different from current, update
      if (
        params &&
        (params.token !== connectionParams?.token || params.tenantId !== connectionParams?.tenantId)
      ) {
        console.log('🔄 Auth params changed, updating WebSocket config...');
        setConnectionParams(params);
        // Don't call updateConfig here - let the useEffect below handle connection
      } else if (!params && connectionParams) {
        // Logged out
        console.log('🚪 User logged out, disconnecting WebSocket...');
        setConnectionParams(null);
        ws.disconnect();
      }
    }, 2000); // Check every 2s or rely on other triggers

    return () => clearInterval(interval);
  }, [ws, connectionParams]);

  // Initial connect if params exist - ONLY when params change
  useEffect(() => {
    if (!connectionParams) {
      console.log('🚫 No credentials - ensuring WebSocket is DISCONNECTED');
      // Explicitly disconnect to prevent any unauthenticated connections
      if (ws.getStatus() !== 'disconnected') {
        ws.disconnect();
      }
      return;
    }

    console.log('🔧 Updating WebSocket config:', {
      tenantId: connectionParams.tenantId,
      hasToken: !!connectionParams.token,
    });

    // Update config with new params
    ws.updateConfig({
      token: connectionParams.token,
      tenantId: connectionParams.tenantId,
    });

    // Only connect if disconnected (not connecting, connected, or error)
    if (status === 'disconnected') {
      console.log('� Initiating WebSocket connection to tenant:', connectionParams.tenantId);
      ws.connect();
    } else {
      console.log(`ℹ️ WebSocket status is '${status}', not attempting connection`);
    }
  }, [connectionParams, ws]); // ⚠️ Removed 'status' to prevent infinite loops

  // Subscribe to tenant room on connect
  useEffect(() => {
    const handleConnected = () => {
      if (connectionParams?.tenantId) {
        console.log('📡 Subscribing to tenant room:', connectionParams.tenantId);
        ws.subscribeToTenant(connectionParams.tenantId);
      }
    };

    const unsubscribe = ws.subscribe('connected', handleConnected);

    // Initial check in case it's already connected
    if (ws.getStatus() === 'connected' && connectionParams?.tenantId) {
      handleConnected();
    }

    return unsubscribe;
  }, [ws, connectionParams]);

  useEffect(() => {
    // Listen for status changes
    const unsubscribe = ws.subscribe('status_change', setStatus);

    // Disconnect on unmount
    return () => {
      unsubscribe();
      ws.disconnect();
    };
  }, [ws]);

  const subscribe = useCallback(
    (eventType: string, handler: (...args: any[]) => void) => ws.subscribe(eventType, handler),
    [ws]
  );

  const send = useCallback(
    (data: any) => {
      ws.send(data);
    },
    [ws]
  );

  const value: WebSocketContextValue = {
    ws,
    status,
    subscribe,
    send,
  };

  return <WebSocketContext.Provider value={value}>{children}</WebSocketContext.Provider>;
};
