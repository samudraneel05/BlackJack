import { useEffect, useRef, useState } from 'react';
import SockJS from 'sockjs-client';
import { Client, Message } from 'stompjs';

interface BotDetectionEvent {
  eventType: string;
  walletAddress: string;
  botScore: number;
  category: string;
  prediction?: string;
  confidence?: number;
  timestamp: string;
}

interface UseWebSocketReturn {
  isConnected: boolean;
  lastEvent: BotDetectionEvent | null;
  error: string | null;
}

/**
 * Custom hook for WebSocket connection to receive real-time bot detection updates
 */
export const useWebSocket = (enabled: boolean = true): UseWebSocketReturn => {
  const [isConnected, setIsConnected] = useState(false);
  const [lastEvent, setLastEvent] = useState<BotDetectionEvent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const clientRef = useRef<Client | null>(null);

  useEffect(() => {
    if (!enabled) {
      return;
    }

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8080';
    const wsUrl = `${apiUrl}/ws`;

    console.log('🔌 Connecting to WebSocket:', wsUrl);

    try {
      // Create SockJS connection
      const socket = new SockJS(wsUrl);
      const client = new Client();
      
      client.webSocketFactory = () => socket;

      client.onConnect = () => {
        console.log('✅ WebSocket connected');
        setIsConnected(true);
        setError(null);

        // Subscribe to bot detection events
        client.subscribe('/topic/bot-detections', (message: Message) => {
          try {
            const event: BotDetectionEvent = JSON.parse(message.body);
            console.log('📡 Received bot detection event:', event);
            setLastEvent(event);
          } catch (err) {
            console.error('Error parsing WebSocket message:', err);
          }
        });
      };

      client.onDisconnect = () => {
        console.log('❌ WebSocket disconnected');
        setIsConnected(false);
      };

      client.onStompError = (frame) => {
        console.error('❌ WebSocket STOMP error:', frame);
        setError('WebSocket connection error');
        setIsConnected(false);
      };

      client.activate();
      clientRef.current = client;

    } catch (err) {
      console.error('Error setting up WebSocket:', err);
      setError('Failed to connect to WebSocket');
    }

    // Cleanup on unmount
    return () => {
      if (clientRef.current) {
        console.log('🔌 Disconnecting WebSocket');
        clientRef.current.deactivate();
      }
    };
  }, [enabled]);

  return { isConnected, lastEvent, error };
};
