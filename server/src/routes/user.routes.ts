import { Router } from 'express';
import { body } from 'express-validator';
import {
    getAllUsers,
    searchUsers,
    getUserById,
    updateProfile,
    uploadProfilePicture
} from '../controllers/user.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validation.middleware';
import { upload } from '../middleware/upload.middleware';

const router = Router();

/**
 * Validation rules for profile update
 */
const updateProfileValidation = [
    body('username')
        .optional()
        .trim()
        .isLength({ min: 3, max: 30 })
        .withMessage('Username must be between 3 and 30 characters')
        .matches(/^[a-zA-Z0-9_]+$/)
        .withMessage('Username can only contain letters, numbers, and underscores'),
    body('profilePicture')
        .optional()
        .trim()
];

/**
 * All user routes are protected
 */
router.use(authenticate);

/**
 * @route   GET /api/users
 * @desc    Get all users (excluding current user)
 * @access  Private
 */
router.get('/', getAllUsers);

/**
 * @route   GET /api/users/search
 * @desc    Search users by username
 * @access  Private
 */
router.get('/search', searchUsers);

/**
 * @route   PUT /api/users/profile
 * @desc    Update user profile
 * @access  Private
 */
router.put('/profile', validate(updateProfileValidation), updateProfile);

/**
 * @route   POST /api/users/profile-picture
 * @desc    Upload profile picture
 * @access  Private
 */
router.post('/profile-picture', upload.single('profilePicture'), uploadProfilePicture);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get('/:id', getUserById);

export default router;
