// 1. MUST BE FIRST: Load environment variables before ANY other imports
import 'dotenv/config';

import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

import express, { Application } from 'express';
import { createServer } from 'http';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDatabase } from './config/database';
import { initializeSocket } from './socket/socket.manager';
import { errorHandler, notFound } from './middleware/error.middleware';



// 2. Route imports (These rely on JWT_SECRET, so they must come after dotenv)
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';
import messageRoutes from './routes/message.routes';

// Remove the old "dotenv.config()" line from down here—it's too late by this point!

// ... rest of your code remains the same ...
const app: Application = express();
const httpServer = createServer(app);

// Port configuration
const PORT = process.env.PORT || 5000;

/**
 * Middleware Configuration
 */

// Security headers
app.use(helmet());

// CORS configuration
app.use(
    cors({
        origin: process.env.CLIENT_URL || 'http://localhost:5173',
        credentials: true
    })
);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiting
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: 'Too many requests from this IP, please try again later.'
});

app.use('/api/', limiter);

// Stricter rate limiting for auth routes
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // Limit each IP to 5 requests per windowMs
    message: 'Too many authentication attempts, please try again later.'
});

app.use('/api/auth/login', authLimiter);
app.use('/api/auth/register', authLimiter);

/**
 * Routes
 */

// Health check
app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// API routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);

// Serve uploaded files
app.use('/uploads', express.static('uploads'));

/**
 * Error Handling
 */
app.use(notFound);
app.use(errorHandler);

/**
 * Initialize Database and Socket.IO
 */
const startServer = async (): Promise<void> => {
    try {
        // Connect to MongoDB
        await connectDatabase();

        // Initialize Socket.IO
        initializeSocket(httpServer);

        // Start server
        httpServer.listen(PORT, () => {
            console.log('');
            console.log('🚀 ================================== 🚀');
            console.log(`✅ Server running on port ${PORT}`);
            console.log(`✅ Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`✅ API: http://localhost:${PORT}/api`);
            console.log(`✅ Socket.IO: http://localhost:${PORT}`);
            console.log('🚀 ================================== 🚀');
            console.log('');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error);
        process.exit(1);
    }
};

// Start the server
startServer();

// Handle unhandled promise rejections
process.on('unhandledRejection', (err: Error) => {
    console.error('❌ Unhandled Promise Rejection:', err);
    httpServer.close(() => process.exit(1));
});
