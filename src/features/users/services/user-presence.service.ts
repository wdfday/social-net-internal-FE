import type { UserPresenceEvent, PresenceCallback } from '../types';
import { websocketService } from '../../../services';

class UserPresenceService {
    private onlineUsers = new Set<string>();
    private callbacks: PresenceCallback[] = [];
    private heartbeatInterval: number | null = null;
    private isInitialized = false;
    private presenceSubscription: any = null;
    private onlineUsersSubscription: any = null;
    private connectionTimeouts: Set<number> = new Set(); // Track timeouts to clear them
    
    init() {
        if (this.isInitialized) {
            return;
        }

        // Subscribe to presence updates and online users list
        this.subscribeToPresenceUpdates();
        this.subscribeToOnlineUsersList();
        
        // Start heartbeat
        this.startHeartbeat();
        
        this.isInitialized = true;
    }
    
    private subscribeToPresenceUpdates() {
        // Wait for WebSocket connection with proper cleanup
        const waitForConnection = () => {
            if (websocketService.isConnected()) {
                this.setupPresenceSubscription();
            } else {
                const timeoutId = window.setTimeout(waitForConnection, 1000);
                this.connectionTimeouts.add(timeoutId);
                // Auto-remove timeout ID after it executes
                setTimeout(() => this.connectionTimeouts.delete(timeoutId), 1100);
            }
        };
        
        waitForConnection();
    }
    
    private subscribeToOnlineUsersList() {
        // Wait for WebSocket connection with proper cleanup
        const waitForConnection = () => {
            if (websocketService.isConnected()) {
                this.setupOnlineUsersSubscription();
            } else {
                const timeoutId = window.setTimeout(waitForConnection, 1000);
                this.connectionTimeouts.add(timeoutId);
                // Auto-remove timeout ID after it executes
                setTimeout(() => this.connectionTimeouts.delete(timeoutId), 1100);
            }
        };
        
        waitForConnection();
    }
    
    private setupPresenceSubscription() {
        try {
            console.log('[UserPresenceService] Setting up presence subscription to /topic/user.presence');
            
            // Subscribe to user presence topic
            this.presenceSubscription = websocketService.subscribe('/topic/user.presence', (message: any) => {
                try {
                    // Message is already parsed by websocketService, just use it directly
                    const presence: UserPresenceEvent = message;
                    this.handlePresenceUpdate(presence);
                } catch (error) {
                    console.error('Error parsing presence update:', error);
                }
            });
            
            console.log('[UserPresenceService] Presence subscription setup complete');
        } catch (error) {
            console.error('Error setting up presence subscription:', error);
        }
    }
    
    private setupOnlineUsersSubscription() {
        try {
            console.log('[UserPresenceService] Setting up online users subscription to /user/queue/online-users');
            
            // Subscribe to personal queue for online users list
            this.onlineUsersSubscription = websocketService.subscribe('/user/queue/online-users', (message: any) => {
                try {
                    // Message is already parsed by websocketService, just use it directly
                    const onlineUserIds: string[] = message;
                    this.handleOnlineUsersList(onlineUserIds);
                } catch (error) {
                    console.error('Error parsing online users list:', error);
                }
            });
            
            console.log('[UserPresenceService] Online users subscription setup complete');
            
            // Request current online users after subscription
            setTimeout(() => {
                console.log('[UserPresenceService] Requesting online users list');
                this.requestOnlineUsers();
            }, 500);
            
        } catch (error) {
            console.error('Error setting up online users subscription:', error);
        }
    }
    
    private handleOnlineUsersList(userIds: string[]) {
        console.log('[UserPresenceService] Received online users list:', userIds);
        
        // Update the entire online users set
        this.onlineUsers = new Set(userIds);
        
        console.log('[UserPresenceService] Updated online users set:', Array.from(this.onlineUsers));
        
        // Notify all callbacks
        this.callbacks.forEach(callback => {
            try {
                callback(new Set(this.onlineUsers));
            } catch (error) {
                console.error('Error in presence callback:', error);
            }
        });
    }
    
    private handlePresenceUpdate(presence: UserPresenceEvent) {
        const userId = presence.userId.toString();
        
        console.log('[UserPresenceService] Presence update:', {
            userId,
            status: presence.status,
            userName: presence.userName
        });
        
        if (presence.status === 'ONLINE') {
            this.onlineUsers.add(userId);
        } else {
            this.onlineUsers.delete(userId);
        }
        
        console.log('[UserPresenceService] Current online users:', Array.from(this.onlineUsers));
        
        // Notify all callbacks
        this.callbacks.forEach(callback => {
            try {
                callback(new Set(this.onlineUsers), presence);
            } catch (error) {
                console.error('Error in presence callback:', error);
            }
        });
    }
    
    private startHeartbeat() {
        // Clear existing interval if any
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
            this.heartbeatInterval = null;
        }
        
        // Only start heartbeat if WebSocket is connected
        if (!websocketService.isConnected()) {
            return;
        }
        
        this.heartbeatInterval = window.setInterval(() => {
            try {
                if (websocketService.isConnected()) {
                    websocketService.send('/app/user.heartbeat', {});
                } else {
                    // Stop heartbeat if connection is lost
                    this.stopHeartbeat();
                }
            } catch (error) {
                console.error('Error sending heartbeat:', error);
                this.stopHeartbeat();
            }
        }, 300000); // Every 5 minutes
    }
    
    private stopHeartbeat() {
        if (this.heartbeatInterval) {
            clearInterval(this.heartbeatInterval);
            this.heartbeatInterval = null;
        }
    }
    
    onPresenceChange(callback: PresenceCallback): () => void {
        this.callbacks.push(callback);
        
        // Immediately call with current state
        callback(new Set(this.onlineUsers));
        
        // Return unsubscribe function
        return () => {
            const index = this.callbacks.indexOf(callback);
            if (index > -1) {
                this.callbacks.splice(index, 1);
            }
        };
    }
    
    isUserOnline(userId: string | number): boolean {
        return this.onlineUsers.has(userId.toString());
    }
    
    getOnlineUsers(): string[] {
        return Array.from(this.onlineUsers);
    }
    
    getOnlineCount(): number {
        return this.onlineUsers.size;
    }
    
    // Manual refresh - request current online users
    requestOnlineUsers() {
        try {
            if (websocketService.isConnected()) {
                websocketService.send('/app/user.getOnlineUsers', {});
            }
        } catch (error) {
            console.error('Error requesting online users:', error);
        }
    }
    
    cleanup() {
        // Clear all pending timeouts
        this.connectionTimeouts.forEach(timeoutId => {
            clearTimeout(timeoutId);
        });
        this.connectionTimeouts.clear();
        
        // Clear heartbeat
        this.stopHeartbeat();
        
        if (this.presenceSubscription) {
            try {
                this.presenceSubscription.unsubscribe();
            } catch (error) {
                console.error('Error unsubscribing from presence topic:', error);
            }
            this.presenceSubscription = null;
        }
        
        if (this.onlineUsersSubscription) {
            try {
                this.onlineUsersSubscription.unsubscribe();
            } catch (error) {
                console.error('Error unsubscribing from online users topic:', error);
            }
            this.onlineUsersSubscription = null;
        }
        
        this.callbacks = [];
        this.onlineUsers.clear();
        this.isInitialized = false;
    }
    
    // Reconnect functionality
    reconnect() {
        this.cleanup();
        setTimeout(() => {
            this.init();
        }, 1000);
    }
    

}

export const userPresenceService = new UserPresenceService();
export default userPresenceService; 