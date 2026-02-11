import React from 'react';
import { Check, CheckCheck } from 'lucide-react';
import { Message, MessageStatus } from '@/types';
import { Avatar } from '@/components/common/Avatar';
import { useChat } from '@/contexts/ChatContext';
import './MessageItem.css';

interface MessageItemProps {
    message: Message;
    isOwnMessage: boolean;
}

export const MessageItem: React.FC<MessageItemProps> = ({ message, isOwnMessage }) => {
    const { selectedUser } = useChat();

    const formatTime = (date: Date): string => {
        return new Date(date).toLocaleTimeString('en-US', {
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    };

    const getStatusIcon = (status: MessageStatus) => {
        switch (status) {
            case MessageStatus.SENT:
                return <Check size={14} className="message-status-icon" />;
            case MessageStatus.DELIVERED:
                return <CheckCheck size={14} className="message-status-icon" />;
            case MessageStatus.READ:
                return <CheckCheck size={14} className="message-status-icon message-status-read" />;
            default:
                return null;
        }
    };

    return (
        <div className={`message-item ${isOwnMessage ? 'message-item-own' : 'message-item-other'}`}>
            {!isOwnMessage && (
                <div className="message-avatar-container">
                    <Avatar
                        src={selectedUser?.profilePicture}
                        name={selectedUser?.username}
                        size="sm"
                    />
                </div>
            )}
            <div className="message-bubble">
                <p className="message-content">{message.content}</p>
                <div className="message-meta">
                    <span className="message-time">{formatTime(message.createdAt)}</span>
                    {isOwnMessage && getStatusIcon(message.status)}
                </div>
            </div>
        </div>
    );
};
