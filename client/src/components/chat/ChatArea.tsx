import React from 'react';
import { useChat } from '@/contexts/ChatContext';
import { Avatar } from '@/components/common/Avatar';
import { MessageList } from './MessageList';
import { MessageInput } from './MessageInput';
import { TypingIndicator } from './TypingIndicator';
import './ChatArea.css';

export const ChatArea: React.FC = () => {
    const { selectedUser, onlineUsers, typingUsers } = useChat();

    if (!selectedUser) return null;

    const isOnline = onlineUsers.has(selectedUser._id);
    const isTyping = typingUsers.has(selectedUser._id);

    return (
        <div className="chat-area">
            {/* Chat Header */}
            <div className="chat-header">
                <div className="chat-header-user">
                    <Avatar
                        src={selectedUser.profilePicture}
                        name={selectedUser.username}
                        size="md"
                        online={isOnline}
                        showOnlineStatus={true}
                    />
                    <div className="chat-header-info">
                        <h3>{selectedUser.username}</h3>
                        <p>{isOnline ? 'Online' : formatLastSeen(selectedUser.lastSeen)}</p>
                    </div>
                </div>
            </div>

            {/* Messages */}
            <MessageList />

            {/* Typing Indicator */}
            {isTyping && <TypingIndicator username={selectedUser.username} />}

            {/* Message Input */}
            <MessageInput />
        </div>
    );
};

/**
 * Format last seen timestamp
 */
const formatLastSeen = (lastSeen: Date): string => {
    const now = new Date();
    const lastSeenDate = new Date(lastSeen);
    const diffMs = now.getTime() - lastSeenDate.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Active just now';
    if (diffMins < 60) return `Active ${diffMins}m ago`;
    if (diffHours < 24) return `Active ${diffHours}h ago`;
    if (diffDays < 7) return `Active ${diffDays}d ago`;
    return `Last seen ${lastSeenDate.toLocaleDateString()}`;
};
