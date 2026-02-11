import React from 'react';
import './TypingIndicator.css';

interface TypingIndicatorProps {
    username: string;
}

export const TypingIndicator: React.FC<TypingIndicatorProps> = ({ username }) => {
    return (
        <div className="typing-indicator">
            <div className="typing-indicator-content">
                <span className="typing-indicator-text">{username} is typing</span>
                <div className="typing-indicator-dots">
                    <span className="typing-dot"></span>
                    <span className="typing-dot"></span>
                    <span className="typing-dot"></span>
                </div>
            </div>
        </div>
    );
};
