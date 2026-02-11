import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcrypt';

/**
 * User Interface - defines the structure of a user document
 */
export interface IUser extends Document {
    username: string;
    email: string;
    password?: string;

    profilePicture?: string;
    isOnline: boolean;
    lastSeen: Date;
    createdAt: Date;
    updatedAt: Date;
    comparePassword(candidatePassword: string): Promise<boolean>;
}

/**
 * User Schema - MongoDB schema for users
 */
const UserSchema = new Schema<IUser>(
    {
        username: {
            type: String,
            required: [true, 'Username is required'],
            unique: true,
            trim: true,
            minlength: [3, 'Username must be at least 3 characters'],
            maxlength: [30, 'Username cannot exceed 30 characters'],
            match: [/^[a-zA-Z0-9_]+$/, 'Username can only contain letters, numbers, and underscores']
        },
        email: {
            type: String,
            required: [true, 'Email is required'],
            unique: true,
            trim: true,
            lowercase: true,
            match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
        },
        password: {
            type: String,
            required: [true, 'Password is required'],
            minlength: [6, 'Password must be at least 6 characters'],
            select: false // Don't include password in queries by default
        },
        profilePicture: {
            type: String,
            default: null
        },
        isOnline: {
            type: Boolean,
            default: false
        },
        lastSeen: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true, // Automatically add createdAt and updatedAt
        toJSON: {
            transform: function (doc, ret) {
                delete ret.password; // Remove password from JSON responses
                return ret;
            }
        }
    }
);

/**
 * Pre-save hook to hash password before saving to database
 */
UserSchema.pre('save', async function (next) {
    // Only hash if password was changed or document is new
    if (!this.isModified('password')) {
        return next();
    }

    // If for some reason password is missing, stop
    if (!this.password) {
        return next();
    }

    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error: any) {
        next(error);
    }
});


/**
 * Method to compare password for authentication
 */
UserSchema.methods.comparePassword = async function (
    candidatePassword: string
): Promise<boolean> {
    try {
        return await bcrypt.compare(candidatePassword, this.password);
    } catch (error) {
        throw new Error('Error comparing passwords');
    }
};

/**
 * Indexes for better query performance
 */
UserSchema.index({ isOnline: 1 });

export const User = mongoose.model<IUser>('User', UserSchema);
