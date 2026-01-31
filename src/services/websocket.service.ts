import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import type { NotificationResponse } from '../features/notifications';
import {envConfig} from "../app/configs/env.config";
import { useAuthStore } from '../features/auth';

type NotificationCallback = (notification: NotificationResponse) => void;

/**
 * Service for managing WebSocket connections and notifications.
 * It handles connection management, subscription to user notifications,
 * reconnection logic, and provides methods for sending and receiving messages.
 * It uses STOMP over WebSocket for real-time communication
 * and integrates with the authentication store to manage user sessions.
 */
class WebSocketService {
    private client: Client | null = null;
    private connected = false;
    private notificationCallbacks: NotificationCallback[] = [];
    private reconnectAttempts = 0;
    private maxReconnectAttempts = 5;
    private reconnectDelay = 3000;

    constructor() {
        this.client = new Client({
            webSocketFactory: () => new SockJS(`${envConfig.be.url}/ws/notification`),
            connectHeaders: {},
            debug: () => {},
            reconnectDelay: this.reconnectDelay,
            heartbeatIncoming: 30000, // 30 giây thay vì 4 giây
            heartbeatOutgoing: 30000, // 30 giây thay vì 4 giây
        });

        this.client.onConnect = () => {
            console.log('[WebSocketService] 🔌 WebSocket connected!');
            this.connected = true;
            this.reconnectAttempts = 0;
            this.subscribeToUserNotifications();
        };

        this.client.onDisconnect = () => {
            console.log('[WebSocketService] 🔌 WebSocket disconnected');
            this.connected = false;
        };

        this.client.onStompError = () => {
            this.handleReconnect();
        };

        this.client.onWebSocketError = () => {
            this.handleReconnect();
        };
    }

    connect(token?: string) {
        console.log('[WebSocketService] 🔌 Connecting to WebSocket...', { hasToken: !!token, connected: this.connected });
        
        if (token) {
            this.client!.connectHeaders = {
                Authorization: `Bearer ${token}`
            };
            console.log('[WebSocketService] ✅ Token set in headers');
        }
        
        if (!this.connected && this.client) {
            console.log('[WebSocketService] 🚀 Activating client...');
            this.client.activate();
        } else {
            console.log('[WebSocketService] ⚠️ Already connected or no client');
        }
    }

    disconnect() {
        console.log('[WebSocketService] 🔌 Disconnecting...', { connected: this.connected });
        if (this.client) {
            if (this.connected) {
                this.client.deactivate();
                this.connected = false;
                console.log('[WebSocketService] ✅ Disconnected successfully');
            } else {
                console.log('[WebSocketService] ⚠️ Already disconnected');
            }
            // DON'T clear callbacks - they should persist across reconnections
            // this.notificationCallbacks = [];
        } else {
            console.log('[WebSocketService] ⚠️ No client to disconnect');
        }
    }

    private handleReconnect() {
        if (this.reconnectAttempts < this.maxReconnectAttempts) {
            this.reconnectAttempts++;
            setTimeout(() => {
                this.connect();
            }, this.reconnectDelay * this.reconnectAttempts);
        }
    }

    private subscribeToUserNotifications() {
        const userId = this.getUserId();
        if (!userId || !this.client) {
            console.error('[WebSocketService] Cannot subscribe - userId or client is null', { userId, hasClient: !!this.client });
            return;
        }

        // Subscribe to user-specific queue for notifications
        const destination = `/user/queue/notifications`;
        
        console.log('[WebSocketService] 🔔 Subscribing to notifications:', destination, 'for userId:', userId);
        
        this.client.subscribe(destination, (message) => {
            console.log('[WebSocketService] 📨 Received notification message:', message);
            try {
                const notification: NotificationResponse = JSON.parse(message.body);
                console.log('[WebSocketService] ✅ Parsed notification:', notification);
                console.log('[WebSocketService] Calling', this.notificationCallbacks.length, 'callbacks');
                this.notificationCallbacks.forEach(callback => callback(notification));
            } catch (error) {
                console.error('[WebSocketService] ❌ Error parsing notification:', error, 'Raw body:', message.body);
            }
        });
        
        console.log('[WebSocketService] ✅ Subscribed to notifications successfully');
    }

    onNotificationReceived(callback: NotificationCallback) {
        console.log('[WebSocketService] 📝 Registering notification callback, total callbacks:', this.notificationCallbacks.length + 1);
        this.notificationCallbacks.push(callback);
        
        // Return unsubscribe function
        return () => {
            const index = this.notificationCallbacks.indexOf(callback);
            if (index > -1) {
                this.notificationCallbacks.splice(index, 1);
                console.log('[WebSocketService] 🗑️ Unregistered notification callback, remaining:', this.notificationCallbacks.length);
            }
        };
    }

    private getUserId(): string | null {
        try {
            const authState = useAuthStore.getState();
            if (authState.accessToken) {
                const payload = JSON.parse(atob(authState.accessToken.split('.')[1]));
                const userId = payload.userId?.toString() || payload.sub || payload.id?.toString();
                console.log('[WebSocketService] 🔑 Got userId from token:', userId, 'Payload:', payload);
                return userId;
            }
        } catch (error) {
            console.error('[WebSocketService] ❌ Error parsing token:', error);
        }

        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                const userId = user.id?.toString();
                console.log('[WebSocketService] 🔑 Got userId from localStorage:', userId);
                return userId;
            } catch (error) {
                console.error('[WebSocketService] ❌ Error parsing user from localStorage:', error);
                return null;
            }
        }
        
        console.warn('[WebSocketService] ⚠️ No userId found in token or localStorage');
        return null;
    }

    isConnected(): boolean {
        return this.connected;
    }

    // Generic subscribe method for any topic
    subscribe(topic: string, callback: (message: unknown) => void) {
        if (!this.client || !this.connected) {
            return null;
        }

        return this.client.subscribe(topic, (message) => {
            try {
                const data = JSON.parse(message.body);
                callback(data);
            } catch {
                // Ignore parsing errors
            }
        });
    }

    // Generic send method for any destination
    send(destination: string, body: unknown = {}) {
        if (!this.client || !this.connected) {
            return;
        }

        this.client.publish({
            destination,
            body: JSON.stringify(body)
        });
    }

}

export const websocketService = new WebSocketService(); 