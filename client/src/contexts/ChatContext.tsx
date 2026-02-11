import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import { User, Message, Conversation, MessageStatus } from '@/types';
import { socketService } from '@/services/socket.service';
import { messageService } from '@/services/message.service';
import { userService } from '@/services/user.service';
import { useAuth } from './AuthContext';

interface ChatContextType {
    users: User[];
    onlineUsers: Set<string>;
    conversations: Conversation[];
    selectedUser: User | null;
    messages: Message[];
    typingUsers: Set<string>;
    loading: boolean;
    selectUser: (user: User) => Promise<void>;
    sendMessage: (content: string) => void;
    startTyping: () => void;
    stopTyping: () => void;
    markAsRead: (conversationId: string, senderId: string) => void;
    refreshUsers: () => Promise<void>;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [typingUsers, setTypingUsers] = useState<Set<string>>(new Set());
    const [loading, setLoading] = useState(false);

    /**
     * Fetch all users on mount
     */
    useEffect(() => {
        if (currentUser) {
            fetchUsers();
            fetchConversations();
        }
    }, [currentUser]);

    /**
     * Set up socket event listeners
     */
    useEffect(() => {
        if (!currentUser) return;

        const socket = socketService.getSocket();
        if (!socket) return;

        // Online users
        socket.on('online_users', (userIds: string[]) => {
            setOnlineUsers(new Set(userIds));
        });

        socket.on('user_online', (data: { userId: string }) => {
            setOnlineUsers((prev) => new Set(prev).add(data.userId));
            // Update user in users list
            setUsers((prev) =>
                prev.map((u) => (u._id === data.userId ? { ...u, isOnline: true } : u))
            );
        });

        socket.on('user_offline', (data: { userId: string; lastSeen: Date }) => {
            setOnlineUsers((prev) => {
                const newSet = new Set(prev);
                newSet.delete(data.userId);
                return newSet;
            });
            // Update user in users list
            setUsers((prev) =>
                prev.map((u) =>
                    u._id === data.userId ? { ...u, isOnline: false, lastSeen: data.lastSeen } : u
                )
            );
        });

        // Messages
        socket.on('receive_message', (message: Message) => {
            setMessages((prev) => [...prev, message]);

            // Update conversation last message
            fetchConversations();

            // Auto-mark as delivered
            socket.emit('message_delivered', { messageId: message._id });

            // If chat is open with sender, mark as read
            if (selectedUser && typeof message.sender !== 'string' && message.sender._id === selectedUser._id) {
                socket.emit('message_read', { messageId: message._id });
            }
        });

        socket.on('message_sent', (message: Message) => {
            // Message sent confirmation
            setMessages((prev) => [...prev, message]);
            fetchConversations();
        });

        socket.on('message_status_updated', (data: { messageId: string; status: MessageStatus }) => {
            setMessages((prev) =>
                prev.map((msg) =>
                    msg._id === data.messageId ? { ...msg, status: data.status } : msg
                )
            );
        });

        // Typing indicators
        socket.on('user_typing', (data: { userId: string }) => {
            setTypingUsers((prev) => new Set(prev).add(data.userId));
        });

        socket.on('user_stopped_typing', (data: { userId: string }) => {
            setTypingUsers((prev) => {
                const newSet = new Set(prev);
                newSet.delete(data.userId);
                return newSet;
            });
        });

        // Cleanup
        return () => {
            socket.off('online_users');
            socket.off('user_online');
            socket.off('user_offline');
            socket.off('receive_message');
            socket.off('message_sent');
            socket.off('message_status_updated');
            socket.off('user_typing');
            socket.off('user_stopped_typing');
        };
    }, [currentUser, selectedUser]);

    /**
     * Fetch all users
     */
    const fetchUsers = async (): Promise<void> => {
        try {
            const fetchedUsers = await userService.getAllUsers();
            setUsers(fetchedUsers);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    /**
     * Fetch conversations
     */
    const fetchConversations = async (): Promise<void> => {
        try {
            const fetchedConversations = await messageService.getConversations();
            setConversations(fetchedConversations);
        } catch (error) {
            console.error('Error fetching conversations:', error);
        }
    };

    /**
     * Select a user to chat with
     */
    const selectUser = async (user: User): Promise<void> => {
        setSelectedUser(user);
        setLoading(true);

        try {
            const { messages: fetchedMessages, conversation } = await messageService.getMessages(user._id);
            setMessages(fetchedMessages);

            // Mark messages as read
            if (conversation && fetchedMessages.length > 0) {
                await messageService.markAsRead(conversation._id);

                // Emit socket event
                socketService.emit('mark_conversation_read', {
                    conversationId: conversation._id,
                    senderId: user._id
                });
            }
        } catch (error) {
            console.error('Error fetching messages:', error);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Send a message
     */
    const sendMessage = useCallback((content: string): void => {
        if (!selectedUser || !content.trim()) return;

        socketService.emit('send_message', {
            receiverId: selectedUser._id,
            content: content.trim()
        });
    }, [selectedUser]);

    /**
     * Start typing indicator
     */
    const startTyping = useCallback((): void => {
        if (!selectedUser) return;

        socketService.emit('typing_start', {
            receiverId: selectedUser._id
        });
    }, [selectedUser]);

    /**
     * Stop typing indicator
     */
    const stopTyping = useCallback((): void => {
        if (!selectedUser) return;

        socketService.emit('typing_stop', {
            receiverId: selectedUser._id
        });
    }, [selectedUser]);

    /**
     * Mark conversation as read
     */
    const markAsRead = useCallback((conversationId: string, senderId: string): void => {
        socketService.emit('mark_conversation_read', {
            conversationId,
            senderId
        });
    }, []);

    /**
     * Refresh users list
     */
    const refreshUsers = async (): Promise<void> => {
        await fetchUsers();
    };

    const value: ChatContextType = {
        users,
        onlineUsers,
        conversations,
        selectedUser,
        messages,
        typingUsers,
        loading,
        selectUser,
        sendMessage,
        startTyping,
        stopTyping,
        markAsRead,
        refreshUsers
    };

    return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
};

/**
 * Custom hook to use chat context
 */
export const useChat = (): ChatContextType => {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error('useChat must be used within ChatProvider');
    }
    return context;
};
