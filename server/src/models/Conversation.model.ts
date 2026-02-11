import mongoose, { Document, Schema } from 'mongoose';

/**
 * Conversation Interface - defines the structure of a conversation document
 */
export interface IConversation extends Document {
    participants: mongoose.Types.ObjectId[];
    lastMessage?: mongoose.Types.ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Conversation Schema - MongoDB schema for conversations (one-to-one chats)
 */
const ConversationSchema = new Schema<IConversation>(
    {
        participants: {
            type: [Schema.Types.ObjectId],
            ref: 'User',
            required: true,
            validate: {
                validator: function (v: mongoose.Types.ObjectId[]) {
                    return v.length === 2; // Ensure exactly 2 participants for one-to-one chat
                },
                message: 'A conversation must have exactly 2 participants'
            }
        },
        lastMessage: {
            type: Schema.Types.ObjectId,
            ref: 'Message',
            default: null
        }
    },
    {
        timestamps: true
    }
);

/**
 * Compound index to ensure unique conversations between two users
 * and improve query performance
 */
ConversationSchema.index({ participants: 1 }, { unique: true });

/**
 * Static method to find or create a conversation between two users
 */
ConversationSchema.statics.findOrCreate = async function (
    userId1: mongoose.Types.ObjectId,
    userId2: mongoose.Types.ObjectId
) {
    // Sort user IDs to ensure consistent ordering
    const participants = [userId1, userId2].sort();

    let conversation = await this.findOne({
        participants: { $all: participants }
    }).populate('participants', '-password');

    if (!conversation) {
        conversation = await this.create({ participants });
        conversation = await conversation.populate('participants', '-password');
    }

    return conversation;
};

export const Conversation = mongoose.model<IConversation>(
    'Conversation',
    ConversationSchema
);
