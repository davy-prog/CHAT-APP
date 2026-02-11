import React from 'react';
import './Avatar.css';

interface AvatarProps {
    src?: string;
    alt?: string;
    name?: string;
    size?: 'sm' | 'md' | 'lg' | 'xl';
    online?: boolean;
    showOnlineStatus?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
    src,
    alt,
    name,
    size = 'md',
    online = false,
    showOnlineStatus = false
}) => {
    /**
     * Get initials from name
     */
    const getInitials = (name?: string): string => {
        if (!name) return '?';

        const parts = name.trim().split(' ');
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
        }
        return name.substring(0, 2).toUpperCase();
    };

    /**
     * Generate color from name
     */
    const getColorFromName = (name?: string): string => {
        if (!name) return '#0084ff';

        const colors = [
            '#0084ff', '#00c851', '#ff3547', '#ffbb33', '#9c27b0',
            '#ff6f00', '#00bcd4', '#e91e63', '#4caf50', '#ff9800'
        ];

        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }

        return colors[Math.abs(hash) % colors.length];
    };

    return (
        <div className={`avatar avatar-${size}`}>
            {src ? (
                <img src={src} alt={alt || name} className="avatar-image" />
            ) : (
                <div
                    className="avatar-placeholder"
                    style={{ backgroundColor: getColorFromName(name) }}
                >
                    {getInitials(name)}
                </div>
            )}
            {showOnlineStatus && (
                <span className={`avatar-status ${online ? 'avatar-status-online' : 'avatar-status-offline'}`}></span>
            )}
        </div>
    );
};
