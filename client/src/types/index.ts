/**
 * User type definition
 */
export interface User {
    _id: string;
    username: string;
    email: string;
    profilePicture?: string;
    isOnline: boolean;
    lastSeen: Date;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Message status enum
 */
export enum MessageStatus {
    SENT = 'sent',
    DELIVERED = 'delivered',
    READ = 'read'
}

/**
 * Message type definition
 */
export interface Message {
    _id: string;
    conversationId: string;
    sender: User | string;
    receiver: User | string;
    content: string;
    status: MessageStatus;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Conversation type definition
 */
export interface Conversation {
    _id: string;
    participants: User[];
    lastMessage?: Message;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Auth response type
 */
export interface AuthResponse {
    success: boolean;
    message: string;
    data: {
        user: User;
        token: string;
    };
}

/**
 * API response type
 */
export interface ApiResponse<T = any> {
    success: boolean;
    message?: string;
    data?: T;
    errors?: any[];
}

/**
 * Socket event types
 */
export interface SocketEvents {
    // Connection
    connect: () => void;
    disconnect: () => void;

    // Messages
    send_message: (data: { receiverId: string; content: string }) => void;
    receive_message: (message: Message) => void;
    message_sent: (message: Message) => void;
    message_delivered: (data: { messageId: string; conversationId: string }) => void;
    message_status_updated: (data: { messageId: string; status: MessageStatus }) => void;

    // Typing
    typing_start: (data: { receiverId: string }) => void;
    typing_stop: (data: { receiverId: string }) => void;
    user_typing: (data: { userId: string; username: string }) => void;
    user_stopped_typing: (data: { userId: string; username: string }) => void;

    // Online status
    user_online: (data: { userId: string; username: string }) => void;
    user_offline: (data: { userId: string; username: string; lastSeen: Date }) => void;
    online_users: (userIds: string[]) => void;

    // Read receipts
    mark_conversation_read: (data: { conversationId: string; senderId: string }) => void;
    conversation_read: (data: { conversationId: string; readBy: string }) => void;

    // Errors
    error: (data: { message: string }) => void;
}
