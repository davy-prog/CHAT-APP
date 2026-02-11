import { Server as HTTPServer } from 'http';
import { Server, Socket } from 'socket.io';
import { verifyToken } from '../utils/jwt.util';
import { User } from '../models/User.model';
import { handleMessage } from './handlers/message.handler';
import { handleTyping } from './handlers/typing.handler';
import { handleStatus } from './handlers/status.handler';

/**
 * Map to store online users: userId -> socketId
 */
export const onlineUsers = new Map<string, string>();

/**
 * Initialize Socket.IO server
 */
export const initializeSocket = (httpServer: HTTPServer): Server => {
    const io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || 'http://localhost:5173',
            credentials: true
        }
    });

    /**
     * Socket.IO authentication middleware
     */
    io.use(async (socket: Socket, next) => {
        try {
            const token = socket.handshake.auth.token;

            if (!token) {
                return next(new Error('Authentication error: No token provided'));
            }

            // Verify token
            const decoded = verifyToken(token);

            // Find user
            const user = await User.findById(decoded.userId).select('-password');

            if (!user) {
                return next(new Error('Authentication error: User not found'));
            }

            // Attach user to socket
            socket.data.user = user;
            next();
        } catch (error: any) {
            next(new Error('Authentication error: Invalid token'));
        }
    });

    /**
     * Connection event
     */
    io.on('connection', async (socket: Socket) => {
        const user = socket.data.user;
        console.log(`✅ User connected: ${user.username} (${socket.id})`);

        // Add user to online users map
        onlineUsers.set(user._id.toString(), socket.id);

        // Update user online status in database
        await User.findByIdAndUpdate(user._id, { isOnline: true });

        // Broadcast to all clients that this user is online
        io.emit('user_online', {
            userId: user._id,
            username: user.username
        });

        // Send list of online users to the newly connected user
        const onlineUserIds = Array.from(onlineUsers.keys());
        socket.emit('online_users', onlineUserIds);

        /**
         * Message handlers
         */
        handleMessage(io, socket);

        /**
         * Typing indicator handlers
         */
        handleTyping(io, socket);

        /**
         * Message status handlers
         */
        handleStatus(io, socket);

        /**
         * Disconnect event
         */
        socket.on('disconnect', async () => {
            console.log(`❌ User disconnected: ${user.username} (${socket.id})`);

            // Remove user from online users map
            onlineUsers.delete(user._id.toString());

            // Update user online status and last seen in database
            await User.findByIdAndUpdate(user._id, {
                isOnline: false,
                lastSeen: new Date()
            });

            // Broadcast to all clients that this user is offline
            io.emit('user_offline', {
                userId: user._id,
                username: user.username,
                lastSeen: new Date()
            });
        });
    });

    return io;
};

/**
 * Get socket ID for a specific user
 */
export const getSocketId = (userId: string): string | undefined => {
    return onlineUsers.get(userId);
};
