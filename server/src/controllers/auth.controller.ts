import { Request, Response } from 'express';
import { User } from '../models/User.model';
import { generateToken } from '../utils/jwt.util';
import { AuthRequest } from '../middleware/auth.middleware';

/**
 * Register a new user
 * POST /api/auth/register
 */
export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { username, email, password } = req.body;

        // Check if user already exists
        const existingUser = await User.findOne({
            $or: [{ email }, { username }]
        });

        if (existingUser) {
            res.status(400).json({
                success: false,
                message: existingUser.email === email
                    ? 'Email already registered'
                    : 'Username already taken'
            });
            return;
        }

        // Create new user (password will be hashed by pre-save hook)
        const user = await User.create({
            username,
            email,
            password
        });

        // Generate JWT token
        const token = generateToken(user._id.toString());

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    profilePicture: user.profilePicture,
                    isOnline: user.isOnline,
                    lastSeen: user.lastSeen
                },
                token
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Error registering user',
            error: error.message
        });
    }
};

/**
 * Login user
 * POST /api/auth/login
 */
export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        // Find user by email or username and include password field
        const user = await User.findOne({
            $or: [{ email: email.toLowerCase() }, { username: email }]
        }).select('+password');

        if (!user) {
            res.status(401).json({
                success: false,
                message: 'Invalid identifier or password'
            });
            return;
        }

        // Check password
        const isPasswordValid = await user.comparePassword(password);

        if (!isPasswordValid) {
            res.status(401).json({
                success: false,
                message: 'Invalid email or password'
            });
            return;
        }

        // Update user online status
        user.isOnline = true;
        await user.save();

        // Generate JWT token
        const token = generateToken(user._id.toString());

        res.status(200).json({
            success: true,
            message: 'Login successful',
            data: {
                user: {
                    id: user._id,
                    username: user.username,
                    email: user.email,
                    profilePicture: user.profilePicture,
                    isOnline: user.isOnline,
                    lastSeen: user.lastSeen
                },
                token
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Error logging in',
            error: error.message
        });
    }
};

/**
 * Logout user
 * POST /api/auth/logout
 */
export const logout = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        // User is attached to request by auth middleware
        // @ts-ignore
        const userId = req.user._id;

        // Update user online status
        await User.findByIdAndUpdate(userId, {
            isOnline: false,
            lastSeen: new Date()
        });

        res.status(200).json({
            success: true,
            message: 'Logout successful'
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Error logging out',
            error: error.message
        });
    }
};

/**
 * Get current user profile
 * GET /api/auth/me
 */
export const getCurrentUser = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        res.status(200).json({
            success: true,
            data: {
                // @ts-ignore
                user: req.user
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Error fetching user profile',
            error: error.message
        });
    }
};
