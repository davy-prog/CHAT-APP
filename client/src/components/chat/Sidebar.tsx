import React, { useState } from 'react';
import { LogOut, Search, Settings } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useChat } from '@/contexts/ChatContext';
import { Avatar } from '@/components/common/Avatar';
import { ThemeToggle } from '@/components/common/ThemeToggle';
import { Input } from '@/components/common/Input';
import { Button } from '@/components/common/Button';
import { ProfileModal } from '@/components/profile/ProfileModal';
import './Sidebar.css';

export const Sidebar: React.FC = () => {
    const { user, logout } = useAuth();
    const { users, onlineUsers, selectUser, selectedUser } = useChat();
    const [searchQuery, setSearchQuery] = useState('');
    const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);

    const handleLogout = async () => {
        await logout();
    };

    // Filter users based on search query
    const filteredUsers = users.filter((u) =>
        u.username.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <div className="sidebar">
            {/* Header */}
            <div className="sidebar-header">
                <div className="sidebar-user">
                    <Avatar
                        src={user?.profilePicture}
                        name={user?.username}
                        size="md"
                        online={true}
                        showOnlineStatus={true}
                    />
                    <div className="sidebar-user-info">
                        <h3>{user?.username}</h3>
                        <p>Online</p>
                    </div>
                </div>
                <div className="sidebar-actions">
                    <ThemeToggle />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsProfileModalOpen(true)}
                        icon={<Settings size={18} />}
                        title="Profile Settings"
                    />
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleLogout}
                        icon={<LogOut size={18} />}
                        title="Logout"
                    />
                </div>
            </div>

            <ProfileModal
                isOpen={isProfileModalOpen}
                onClose={() => setIsProfileModalOpen(false)}
            />

            {/* Search */}
            <div className="sidebar-search">
                <Input
                    type="text"
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    icon={<Search size={18} />}
                    fullWidth
                />
            </div>

            {/* User List */}
            <div className="sidebar-users">
                <div className="sidebar-section-title">
                    All Users ({filteredUsers.length})
                </div>
                {filteredUsers.length === 0 ? (
                    <div className="sidebar-empty">
                        <p>No users found</p>
                    </div>
                ) : (
                    <div className="sidebar-user-list">
                        {filteredUsers.map((u) => {
                            const isOnline = onlineUsers.has(u._id);
                            const isSelected = selectedUser?._id === u._id;

                            return (
                                <div
                                    key={u._id}
                                    className={`sidebar-user-item ${isSelected ? 'sidebar-user-item-active' : ''}`}
                                    onClick={() => selectUser(u)}
                                >
                                    <Avatar
                                        src={u.profilePicture}
                                        name={u.username}
                                        size="md"
                                        online={isOnline}
                                        showOnlineStatus={true}
                                    />
                                    <div className="sidebar-user-item-info">
                                        <h4>{u.username}</h4>
                                        <p className="sidebar-user-status">
                                            {isOnline ? (
                                                <span className="status-online">Online</span>
                                            ) : (
                                                <span className="status-offline">
                                                    {formatLastSeen(u.lastSeen)}
                                                </span>
                                            )}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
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

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return lastSeenDate.toLocaleDateString();
};
