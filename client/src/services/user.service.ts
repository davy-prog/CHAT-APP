import api from './api.service';
import { User, ApiResponse } from '@/types';

/**
 * User service
 */

export const userService = {
    /**
     * Get all users
     */
    getAllUsers: async (): Promise<User[]> => {
        const response = await api.get<ApiResponse<{ users: User[] }>>('/users');
        return response.data.data?.users || [];
    },

    /**
     * Search users by username
     */
    searchUsers: async (query: string): Promise<User[]> => {
        const response = await api.get<ApiResponse<{ users: User[] }>>(`/users/search?q=${query}`);
        return response.data.data?.users || [];
    },

    /**
     * Get user by ID
     */
    getUserById: async (userId: string): Promise<User> => {
        const response = await api.get<ApiResponse<{ user: User }>>(`/users/${userId}`);
        return response.data.data!.user;
    },

    /**
     * Update user profile
     */
    updateProfile: async (data: { username?: string; profilePicture?: string }): Promise<User> => {
        const response = await api.put<ApiResponse<{ user: User }>>('/users/profile', data);
        return response.data.data!.user;
    }
};
