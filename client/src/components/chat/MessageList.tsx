import React, { useEffect, useRef } from 'react';
import { useChat } from '@/contexts/ChatContext';
import { useAuth } from '@/contexts/AuthContext';
import { MessageItem } from './MessageItem';
import './MessageList.css';

export const MessageList: React.FC = () => {
    const { messages, loading } = useChat();
    const { user } = useAuth();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    /**
     * Scroll to bottom when messages change
     */
    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    if (loading) {
        return (
            <div className="message-list">
                <div className="message-list-loading">
                    <div className="spinner"></div>
                    <p>Loading messages...</p>
                </div>
            </div>
        );
    }

    if (messages.length === 0) {
        return (
            <div className="message-list">
                <div className="message-list-empty">
                    <div className="message-list-empty-icon">👋</div>
                    <h3>No messages yet</h3>
                    <p>Start the conversation by sending a message</p>
                </div>
            </div>
        );
    }

    return (
        <div className="message-list">
            <div className="message-list-content">
                {messages.map((message, index) => {
                    const isOwnMessage = typeof message.sender === 'object'
                        ? message.sender._id === user?._id
                        : message.sender === user?._id;

                    // Check if we need to show date separator
                    const showDateSeparator = shouldShowDateSeparator(messages, index);

                    return (
                        <React.Fragment key={message._id}>
                            {showDateSeparator && (
                                <div className="message-date-separator">
                                    <span>{formatDate(message.createdAt)}</span>
                                </div>
                            )}
                            <MessageItem message={message} isOwnMessage={isOwnMessage} />
                        </React.Fragment>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>
        </div>
    );
};

/**
 * Check if we should show date separator
 */
const shouldShowDateSeparator = (messages: any[], index: number): boolean => {
    if (index === 0) return true;

    const currentDate = new Date(messages[index].createdAt).toDateString();
    const previousDate = new Date(messages[index - 1].createdAt).toDateString();

    return currentDate !== previousDate;
};

/**
 * Format date for separator
 */
const formatDate = (date: Date): string => {
    const messageDate = new Date(date);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
        return 'Today';
    } else if (messageDate.toDateString() === yesterday.toDateString()) {
        return 'Yesterday';
    } else {
        return messageDate.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: messageDate.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
        });
    }
};
