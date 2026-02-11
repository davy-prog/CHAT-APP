import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, AuthResponse } from '@/types';
import { authService } from '@/services/auth.service';
import { socketService } from '@/services/socket.service';

interface AuthContextType {
    user: User | null;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    register: (username: string, email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    /**
     * Initialize auth state from localStorage
     */
    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');

        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));

            // Connect to socket
            socketService.connect(storedToken);
        }

        setLoading(false);
    }, []);

    /**
     * Login function
     */
    const login = async (email: string, password: string): Promise<void> => {
        try {
            const response: AuthResponse = await authService.login(email, password);

            const { user, token } = response.data;

            // Store in state
            setUser(user);
            setToken(token);

            // Store in localStorage
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Connect to socket
            socketService.connect(token);
        } catch (error: any) {
            const serverMessage = error.response?.data?.message;
            const validationErrors = error.response?.data?.errors;

            if (validationErrors && Array.isArray(validationErrors)) {
                const detailedError = validationErrors.map((err: any) => err.message).join('. ');
                throw new Error(`${serverMessage}: ${detailedError}`);
            }

            throw new Error(serverMessage || 'Login failed');
        }
    };

    /**
     * Register function
     */
    const register = async (username: string, email: string, password: string): Promise<void> => {
        try {
            const response: AuthResponse = await authService.register(username, email, password);

            const { user, token } = response.data;

            // Store in state
            setUser(user);
            setToken(token);

            // Store in localStorage
            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));

            // Connect to socket
            socketService.connect(token);
        } catch (error: any) {
            const serverMessage = error.response?.data?.message;
            const validationErrors = error.response?.data?.errors;

            if (validationErrors && Array.isArray(validationErrors)) {
                const detailedError = validationErrors.map((err: any) => err.message).join('. ');
                throw new Error(`${serverMessage}: ${detailedError}`);
            }

            throw new Error(serverMessage || 'Registration failed');
        }
    };

    /**
     * Logout function
     */
    const logout = async (): Promise<void> => {
        try {
            await authService.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            // Clear state
            setUser(null);
            setToken(null);

            // Clear localStorage
            localStorage.removeItem('token');
            localStorage.removeItem('user');

            // Disconnect socket
            socketService.disconnect();
        }
    };

    /**
     * Update user in state and localStorage
     */
    const updateUser = (updatedUser: User): void => {
        setUser(updatedUser);
        localStorage.setItem('user', JSON.stringify(updatedUser));
    };

    const value: AuthContextType = {
        user,
        token,
        loading,
        login,
        register,
        logout,
        updateUser
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Custom hook to use auth context
 */
export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within AuthProvider');
    }
    return context;
};
