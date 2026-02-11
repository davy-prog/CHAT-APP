import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt.util';
import { User } from '../models/User.model';

import { IUser } from '../models/User.model';

declare global {
    namespace Express {
        interface Request {
            user: IUser;
        }
    }
}

/**
 * Extended request interface (kept for compatibility)
 */
export interface AuthRequest extends Request {
    user: IUser;
}

/**
 * Authentication middleware to protect routes
 * Verifies JWT token and attaches user to request object
 */
export const authenticate = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
): Promise<void> => {
    try {
        // Get token from Authorization header
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            res.status(401).json({
                success: false,
                message: 'No token provided. Authorization denied.'
            });
            return;
        }

        // Extract token
        const token = authHeader.split(' ')[1];

        // Verify token
        const decoded = verifyToken(token);

        // Find user by ID from token
        const user = await User.findById(decoded.userId).select('-password');

        if (!user) {
            res.status(401).json({
                success: false,
                message: 'User not found. Authorization denied.'
            });
            return;
        }

        // Attach user to request object
        req.user = user;
        next();
    } catch (error: any) {
        res.status(401).json({
            success: false,
            message: 'Invalid token. Authorization denied.',
            error: error.message
        });
    }
};
