import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import { User } from '../models/User.model';

/**
 * Get all users (excluding current user)
 * GET /api/users
 */
export const getAllUsers = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const currentUserId = req.user._id;

        // Get all users except the current user
        const users = await User.find({ _id: { $ne: currentUserId } })
            .select('-password')
            .sort({ username: 1 });

        res.status(200).json({
            success: true,
            data: {
                users
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Error fetching users',
            error: error.message
        });
    }
};

/**
 * Search users by username
 * GET /api/users/search?q=username
 */
export const searchUsers = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { q } = req.query;
        const currentUserId = req.user._id;

        if (!q || typeof q !== 'string') {
            res.status(400).json({
                success: false,
                message: 'Search query is required'
            });
            return;
        }

        // Search users by username (case-insensitive)
        const users = await User.find({
            _id: { $ne: currentUserId },
            username: { $regex: q, $options: 'i' }
        })
            .select('-password')
            .limit(10);

        res.status(200).json({
            success: true,
            data: {
                users
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Error searching users',
            error: error.message
        });
    }
};

/**
 * Get user by ID
 * GET /api/users/:id
 */
export const getUserById = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { id } = req.params;

        const user = await User.findById(id).select('-password');

        if (!user) {
            res.status(404).json({
                success: false,
                message: 'User not found'
            });
            return;
        }

        res.status(200).json({
            success: true,
            data: {
                user
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Error fetching user',
            error: error.message
        });
    }
};

/**
 * Update user profile
 * PUT /api/users/profile
 */
export const updateProfile = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user._id;
        const { username, profilePicture } = req.body;

        const updateData: any = {};
        if (username) updateData.username = username;
        if (profilePicture) updateData.profilePicture = profilePicture;

        const user = await User.findByIdAndUpdate(
            userId,
            updateData,
            { new: true, runValidators: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: 'Profile updated successfully',
            data: {
                user
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Error updating profile',
            error: error.message
        });
    }
};
/**
 * Upload profile picture
 * POST /api/users/profile-picture
 */
export const uploadProfilePicture = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user._id;

        if (!req.file) {
            res.status(400).json({
                success: false,
                message: 'No file uploaded'
            });
            return;
        }

        // Generate URL for the uploaded file
        // Note: In production, you'd use a cloud storage URL
        const profilePicture = `/uploads/profile-pictures/${req.file.filename}`;

        const user = await User.findByIdAndUpdate(
            userId,
            { profilePicture },
            { new: true }
        ).select('-password');

        res.status(200).json({
            success: true,
            message: 'Profile picture uploaded successfully',
            data: {
                user
            }
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: 'Error uploading profile picture',
            error: error.message
        });
    }
};
