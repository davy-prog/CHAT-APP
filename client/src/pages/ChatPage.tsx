import React from 'react';
import { useChat } from '@/contexts/ChatContext';
import { Sidebar } from '@/components/chat/Sidebar';
import { ChatArea } from '@/components/chat/ChatArea';
import './ChatPage.css';

export const ChatPage: React.FC = () => {
    const { selectedUser } = useChat();

    return (
        <div className="chat-page">
            <Sidebar />
            {selectedUser ? (
                <ChatArea />
            ) : (
                <div className="chat-empty-state">
                    <div className="chat-empty-content">
                        <div className="chat-empty-icon">💬</div>
                        <h2>Select a conversation</h2>
                        <p>Choose a user from the sidebar to start chatting</p>
                    </div>
                </div>
            )}
        </div>
    );
};
