import React, { useState, KeyboardEvent, useRef, useEffect } from 'react';
import { Send } from 'lucide-react';
import { useChat } from '@/contexts/ChatContext';
import { Button } from '@/components/common/Button';
import './MessageInput.css';

export const MessageInput: React.FC = () => {
    const { sendMessage, startTyping, stopTyping } = useChat();
    const [message, setMessage] = useState('');
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    /**
     * Auto-resize textarea
     */
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
        }
    }, [message]);

    /**
     * Handle input change
     */
    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setMessage(e.target.value);

        // Emit typing indicator
        startTyping();

        // Clear previous timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        // Stop typing after 2 seconds of inactivity
        typingTimeoutRef.current = setTimeout(() => {
            stopTyping();
        }, 2000);
    };

    /**
     * Handle send message
     */
    const handleSend = () => {
        if (!message.trim()) return;

        sendMessage(message);
        setMessage('');
        stopTyping();

        // Clear typing timeout
        if (typingTimeoutRef.current) {
            clearTimeout(typingTimeoutRef.current);
        }

        // Focus back on textarea
        textareaRef.current?.focus();
    };

    /**
     * Handle key press (Enter to send, Shift+Enter for new line)
     */
    const handleKeyPress = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <div className="message-input">
            <div className="message-input-container">
                <textarea
                    ref={textareaRef}
                    className="message-input-field"
                    placeholder="Type a message..."
                    value={message}
                    onChange={handleChange}
                    onKeyPress={handleKeyPress}
                    rows={1}
                    maxLength={5000}
                />
                <Button
                    variant="primary"
                    size="md"
                    onClick={handleSend}
                    disabled={!message.trim()}
                    icon={<Send size={18} />}
                    title="Send message"
                />
            </div>
            {message.length > 4500 && (
                <div className="message-input-counter">
                    {message.length} / 5000
                </div>
            )}
        </div>
    );
};
