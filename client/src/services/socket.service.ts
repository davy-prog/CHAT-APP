import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket: Socket | null = null;

/**
 * Socket service for managing Socket.IO connection
 */

export const socketService = {
    /**
     * Connect to Socket.IO server
     */
    connect: (token: string): Socket => {
        if (socket?.connected) {
            return socket;
        }

        socket = io(SOCKET_URL, {
            auth: {
                token
            },
            autoConnect: true,
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5
        });

        socket.on('connect', () => {
            console.log('✅ Socket connected:', socket?.id);
        });

        socket.on('disconnect', (reason) => {
            console.log('❌ Socket disconnected:', reason);
        });

        socket.on('connect_error', (error) => {
            console.error('Socket connection error:', error.message);
        });

        return socket;
    },

    /**
     * Disconnect from Socket.IO server
     */
    disconnect: (): void => {
        if (socket) {
            socket.disconnect();
            socket = null;
        }
    },

    /**
     * Get current socket instance
     */
    getSocket: (): Socket | null => {
        return socket;
    },

    /**
     * Emit event to server
     */
    emit: (event: string, data?: any): void => {
        if (socket?.connected) {
            socket.emit(event, data);
        }
    },

    /**
     * Listen to event from server
     */
    on: (event: string, callback: (...args: any[]) => void): void => {
        if (socket) {
            socket.on(event, callback);
        }
    },

    /**
     * Remove event listener
     */
    off: (event: string, callback?: (...args: any[]) => void): void => {
        if (socket) {
            socket.off(event, callback);
        }
    }
};
