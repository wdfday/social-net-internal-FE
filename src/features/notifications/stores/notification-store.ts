import { create } from 'zustand';
import type { NotificationResponse } from '../types';
import { notificationService } from '../services';
import { websocketService } from '../../../services';
import type { Page } from '../../../shared';

interface NotificationState {
    notifications: NotificationResponse[];
    unreadCount: number;
    currentPage: number;
    totalPages: number;
    totalElements: number;
    isLoading: boolean;
    error: string | null;
    isWebSocketConnected: boolean;
    newNotifications: NotificationResponse[];

    // Actions
    fetchNotifications: (page?: number) => Promise<void>;
    markAsRead: (id: string | number) => Promise<void>;
    markAsUnread: (id: string | number) => Promise<void>;
    markAllAsRead: () => Promise<void>;
    addNotification: (notification: NotificationResponse) => void;
    connectWebSocket: (token?: string) => void;
    disconnectWebSocket: () => void;
    clearError: () => void;
    clearNewNotifications: () => void;
    reset: () => void;
}

const initialState = {
    notifications: [],
    unreadCount: 0,
    currentPage: 0,
    totalPages: 0,
    totalElements: 0,
    isLoading: false,
    error: null,
    isWebSocketConnected: false,
    newNotifications: [],
};

export const useNotificationStore = create<NotificationState>((set, get) => ({
    ...initialState,

    fetchNotifications: async (page = 0) => {
        set({ isLoading: true, error: null });
        try {
            const response = await notificationService.getMyNotifications(page);
            if (response.code === 200 && response.data) {
                const pageData: Page<NotificationResponse> = response.data;
                const unreadCount = pageData.content.filter(n => !n.isRead).length;
                
                set({
                    notifications: page === 0 ? pageData.content : [...get().notifications, ...pageData.content],
                    unreadCount: page === 0 ? unreadCount : get().unreadCount,
                    currentPage: pageData.number,
                    totalPages: pageData.totalPages,
                    totalElements: pageData.totalElements,
                    isLoading: false
                });
            }
        } catch (error) {
            set({ 
                error: error instanceof Error ? error.message : 'Failed to fetch notifications',
                isLoading: false 
            });
        }
    },

    markAsRead: async (id: string | number) => {
        try {
            await notificationService.markAsRead(id);
            set(state => ({
                notifications: state.notifications.map(n => 
                    n.id === String(id) ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
                ),
                unreadCount: Math.max(0, state.unreadCount - 1)
            }));
        } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Failed to mark as read' });
        }
    },

    markAsUnread: async (id: string | number) => {
        try {
            await notificationService.markAsUnread(id);
            set(state => ({
                notifications: state.notifications.map(n => 
                    n.id === String(id) ? { ...n, isRead: false, readAt: undefined } : n
                ),
                unreadCount: state.unreadCount + 1
            }));
        } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Failed to mark as unread' });
        }
    },

    markAllAsRead: async () => {
        try {
            await notificationService.markAllAsRead();
            set(state => ({
                notifications: state.notifications.map(n => ({ 
                    ...n, 
                    isRead: true, 
                    readAt: new Date().toISOString() 
                })),
                unreadCount: 0
            }));
        } catch (error) {
            set({ error: error instanceof Error ? error.message : 'Failed to mark all as read' });
        }
    },

    addNotification: (notification: NotificationResponse) => {
        console.log('[NotificationStore] ➕ Adding notification to store:', notification);
        
        set(state => {
            const newState = {
                notifications: [notification, ...state.notifications],
                unreadCount: !notification.isRead ? state.unreadCount + 1 : state.unreadCount,
                totalElements: state.totalElements + 1,
                newNotifications: [notification, ...state.newNotifications]
            };
            console.log('[NotificationStore] ✅ New state:', {
                notificationsCount: newState.notifications.length,
                unreadCount: newState.unreadCount,
                newNotificationsCount: newState.newNotifications.length
            });
            return newState;
        });

        // Show browser notification if permission granted
        if (Notification.permission === 'granted') {
            console.log('[NotificationStore] 🔔 Showing browser notification');
            new Notification(notification.title, {
                body: notification.content,
                icon: '/favicon.ico',
                tag: `notification-${notification.id}`
            });
        } else {
            console.log('[NotificationStore] ⚠️ Browser notification permission:', Notification.permission);
        }
    },

    connectWebSocket: (token?: string) => {
        console.log('[NotificationStore] 🔌 Connecting WebSocket...', { hasToken: !!token });
        
        // IMPORTANT: Register callback BEFORE connecting
        // This ensures callback is ready when subscription is created
        const unsubscribe = websocketService.onNotificationReceived((notification) => {
            console.log('[NotificationStore] 📨 Received notification in store:', notification);
            get().addNotification(notification);
        });
        
        console.log('[NotificationStore] ✅ Callback registered, now connecting...');

        // Connect to WebSocket (this will trigger subscription)
        websocketService.connect(token);
        
        set({ isWebSocketConnected: true });

        // Store unsubscribe function for cleanup
        (window as any).__notificationUnsubscribe = unsubscribe;
        
        console.log('[NotificationStore] ✅ WebSocket connection initiated');
    },

    disconnectWebSocket: () => {
        console.log('[NotificationStore] 🔌 Disconnecting WebSocket...');
        
        websocketService.disconnect();
        
        // Cleanup subscription
        if ((window as any).__notificationUnsubscribe) {
            console.log('[NotificationStore] 🗑️ Cleaning up notification subscription');
            (window as any).__notificationUnsubscribe();
            delete (window as any).__notificationUnsubscribe;
        }
        
        set({ isWebSocketConnected: false });
        console.log('[NotificationStore] ✅ WebSocket disconnected');
    },

    clearError: () => set({ error: null }),

    clearNewNotifications: () => set({ newNotifications: [] }),

    reset: () => {
        get().disconnectWebSocket();
        set(initialState);
    }
})); 