import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { Message, MessageStatus } from '../models/Message.model';
import { Conversation } from '../models/Conversation.model';
import mongoose from 'mongoose';

/**
 * Get all conversations for current user
 * GET /api/messages/conversations
 */
export const getConversations = async (
    req: AuthRequest,
    res: Response
): Promise<void> => {
    try {
        const userId = req.user._id;

        // Find all conversations where user is a participant
        const conversations = await Conversation.find({
            participants: userId
        })
            .populate('participants', '-password')
            .populate({
                path: 'lastMessage',
                select: 'content sender createdAt status'
            })
            .sort({ updatedAt: -1 });

        res.status(200).json({
            success: true,
            data: {
                conversations
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Error fetching conversations',
            error: error.message
        });
    }
};

/**
 * Get messages for a specific conversation with another user
 * GET /api/messages/:userId
 */
export const getMessages = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const currentUserId = req.user._id;
        const { userId } = req.params;

        // Validate userId
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            res.status(400).json({
                success: false,
                message: 'Invalid user ID'
            });
            return;
        }

        const otherUserId = new mongoose.Types.ObjectId(userId);

        // Find or create conversation
        const conversation = await (Conversation as any).findOrCreate(
            currentUserId,
            otherUserId
        );

        // Get all messages in this conversation
        const messages = await Message.find({
            conversationId: conversation._id
        })
            .populate('sender', 'username profilePicture')
            .populate('receiver', 'username profilePicture')
            .sort({ createdAt: 1 });

        res.status(200).json({
            success: true,
            data: {
                conversation,
                messages
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Error fetching messages',
            error: error.message
        });
    }
};

/**
 * Mark messages as read
 * PUT /api/messages/:conversationId/read
 */
export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const currentUserId = req.user._id;
        const { conversationId } = req.params;

        // Update all unread messages in this conversation where current user is receiver
        await Message.updateMany(
            {
                conversationId,
                receiver: currentUserId,
                status: { $ne: MessageStatus.READ }
            },
            {
                status: MessageStatus.READ
            }
        );

        res.status(200).json({
            success: true,
            message: 'Messages marked as read'
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Error marking messages as read',
            error: error.message
        });
    }
};
