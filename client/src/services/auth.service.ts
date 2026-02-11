import api from './api.service';
import { AuthResponse } from '@/types';

/**
 * Authentication service
 */

export const authService = {
    /**
     * Register a new user
     */
    register: async (username: string, email: string, password: string): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/auth/register', {
            username,
            email,
            password
        });
        return response.data;
    },

    /**
     * Login user
     */
    login: async (email: string, password: string): Promise<AuthResponse> => {
        const response = await api.post<AuthResponse>('/auth/login', {
            email,
            password
        });
        return response.data;
    },

    /**
     * Logout user
     */
    logout: async (): Promise<void> => {
        await api.post('/auth/logout');
    },

    /**
     * Get current user profile
     */
    getCurrentUser: async () => {
        const response = await api.get('/auth/me');
        return response.data;
    }
};
