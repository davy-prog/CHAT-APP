import { Server, Socket } from 'socket.io';
import { getSocketId } from '../socket.manager';

/**
 * Handle typing indicator socket events
 */
export const handleTyping = (io: Server, socket: Socket): void => {
    /**
     * User started typing
     * Client emits: { receiverId }
     */
    socket.on('typing_start', (data: { receiverId: string }) => {
        try {
            const sender = socket.data.user;
            const { receiverId } = data;

            if (!receiverId) {
                return;
            }

            // Get receiver's socket ID
            const receiverSocketId = getSocketId(receiverId);

            // If receiver is online, notify them
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('user_typing', {
                    userId: sender._id,
                    username: sender.username
                });
            }
        } catch (error) {
            console.error('Error handling typing start:', error);
        }
    });

    /**
     * User stopped typing
     * Client emits: { receiverId }
     */
    socket.on('typing_stop', (data: { receiverId: string }) => {
        try {
            const sender = socket.data.user;
            const { receiverId } = data;

            if (!receiverId) {
                return;
            }

            // Get receiver's socket ID
            const receiverSocketId = getSocketId(receiverId);

            // If receiver is online, notify them
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('user_stopped_typing', {
                    userId: sender._id,
                    username: sender.username
                });
            }
        } catch (error) {
            console.error('Error handling typing stop:', error);
        }
    });
};
