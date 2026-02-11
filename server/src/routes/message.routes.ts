import { Router } from 'express';
import {
    getConversations,
    getMessages,
    markAsRead
} from '../controllers/message.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * All message routes are protected
 */
router.use(authenticate);

/**
 * @route   GET /api/messages/conversations
 * @desc    Get all conversations for current user
 * @access  Private
 */
router.get('/conversations', getConversations);

/**
 * @route   GET /api/messages/:userId
 * @desc    Get messages with a specific user
 * @access  Private
 */
router.get('/:userId', getMessages);

/**
 * @route   PUT /api/messages/:conversationId/read
 * @desc    Mark messages as read
 * @access  Private
 */
router.put('/:conversationId/read', markAsRead);

export default router;
