import { Server, Socket } from 'socket.io';
import { Message, MessageStatus } from '../../models/Message.model';
import { Conversation } from '../../models/Conversation.model';
import { getSocketId } from '../socket.manager';
import mongoose from 'mongoose';

/**
 * Handle message-related socket events
 */
export const handleMessage = (io: Server, socket: Socket): void => {
    /**
     * Send message event
     * Client emits: { receiverId, content }
     */
    socket.on('send_message', async (data: { receiverId: string; content: string }) => {
        try {
            const sender = socket.data.user;
            const { receiverId, content } = data;

            // Validate input
            if (!receiverId || !content) {
                socket.emit('error', { message: 'Receiver ID and content are required' });
                return;
            }

            if (!mongoose.Types.ObjectId.isValid(receiverId)) {
                socket.emit('error', { message: 'Invalid receiver ID' });
                return;
            }

            const receiverObjectId = new mongoose.Types.ObjectId(receiverId);

            // Find or create conversation
            const conversation = await (Conversation as any).findOrCreate(
                sender._id,
                receiverObjectId
            );

            // Create message
            const message = await Message.create({
                conversationId: conversation._id,
                sender: sender._id,
                receiver: receiverObjectId,
                content,
                status: MessageStatus.SENT
            });

            // Populate sender and receiver info
            await message.populate('sender', 'username profilePicture');
            await message.populate('receiver', 'username profilePicture');

            // Update conversation's last message
            await Conversation.findByIdAndUpdate(conversation._id, {
                lastMessage: message._id
            });

            // Get receiver's socket ID
            const receiverSocketId = getSocketId(receiverId);

            // If receiver is online, emit message and update status to delivered
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('receive_message', message);

                // Update message status to delivered
                message.status = MessageStatus.DELIVERED;
                await message.save();

                // Notify sender that message was delivered
                socket.emit('message_delivered', {
                    messageId: message._id,
                    conversationId: conversation._id
                });
            }

            // Send confirmation to sender
            socket.emit('message_sent', message);
        } catch (error: any) {
            console.error('Error sending message:', error);
            socket.emit('error', { message: 'Failed to send message' });
        }
    });
};
