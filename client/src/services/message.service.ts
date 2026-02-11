import api from './api.service';
import { Conversation, Message, ApiResponse } from '@/types';

/**
 * Message service
 */

export const messageService = {
    /**
     * Get all conversations for current user
     */
    getConversations: async (): Promise<Conversation[]> => {
        const response = await api.get<ApiResponse<{ conversations: Conversation[] }>>('/messages/conversations');
        return response.data.data?.conversations || [];
    },

    /**
     * Get messages with a specific user
     */
    getMessages: async (userId: string): Promise<{ conversation: Conversation; messages: Message[] }> => {
        const response = await api.get<ApiResponse<{ conversation: Conversation; messages: Message[] }>>(`/messages/${userId}`);
        return response.data.data!;
    },

    /**
     * Mark messages as read
     */
    markAsRead: async (conversationId: string): Promise<void> => {
        await api.put(`/messages/${conversationId}/read`);
    }
};
