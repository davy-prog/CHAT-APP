import { Server, Socket } from 'socket.io';
import { Message, MessageStatus } from '../../models/Message.model';
import { getSocketId } from '../socket.manager';

/**
 * Handle message status update socket events
 */
export const handleStatus = (io: Server, socket: Socket): void => {
    /**
     * Mark message as delivered
     * Client emits: { messageId }
     */
    socket.on('message_delivered', async (data: { messageId: string }) => {
        try {
            const { messageId } = data;

            if (!messageId) {
                return;
            }

            // Update message status
            const message = await Message.findByIdAndUpdate(
                messageId,
                { status: MessageStatus.DELIVERED },
                { new: true }
            );

            if (!message) {
                return;
            }

            // Notify sender
            const senderSocketId = getSocketId(message.sender.toString());
            if (senderSocketId) {
                io.to(senderSocketId).emit('message_status_updated', {
                    messageId: message._id,
                    status: MessageStatus.DELIVERED
                });
            }
        } catch (error) {
            console.error('Error updating message to delivered:', error);
        }
    });

    /**
     * Mark message as read
     * Client emits: { messageId }
     */
    socket.on('message_read', async (data: { messageId: string }) => {
        try {
            const { messageId } = data;

            if (!messageId) {
                return;
            }

            // Update message status
            const message = await Message.findByIdAndUpdate(
                messageId,
                { status: MessageStatus.READ },
                { new: true }
            );

            if (!message) {
                return;
            }

            // Notify sender
            const senderSocketId = getSocketId(message.sender.toString());
            if (senderSocketId) {
                io.to(senderSocketId).emit('message_status_updated', {
                    messageId: message._id,
                    status: MessageStatus.READ
                });
            }
        } catch (error) {
            console.error('Error updating message to read:', error);
        }
    });

    /**
     * Mark all messages in a conversation as read
     * Client emits: { conversationId, senderId }
     */
    socket.on('mark_conversation_read', async (data: { conversationId: string; senderId: string }) => {
        try {
            const currentUser = socket.data.user;
            const { conversationId, senderId } = data;

            if (!conversationId || !senderId) {
                return;
            }

            // Update all unread messages in this conversation
            await Message.updateMany(
                {
                    conversationId,
                    receiver: currentUser._id,
                    sender: senderId,
                    status: { $ne: MessageStatus.READ }
                },
                {
                    status: MessageStatus.READ
                }
            );

            // Notify sender
            const senderSocketId = getSocketId(senderId);
            if (senderSocketId) {
                io.to(senderSocketId).emit('conversation_read', {
                    conversationId,
                    readBy: currentUser._id
                });
            }
        } catch (error) {
            console.error('Error marking conversation as read:', error);
        }
    });
};
