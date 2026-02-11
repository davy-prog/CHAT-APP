import mongoose, { Document, Schema } from 'mongoose';

/**
 * Message status enum
 */
export enum MessageStatus {
    SENT = 'sent',
    DELIVERED = 'delivered',
    READ = 'read'
}

/**
 * Message Interface - defines the structure of a message document
 */
export interface IMessage extends Document {
    conversationId: mongoose.Types.ObjectId;
    sender: mongoose.Types.ObjectId;
    receiver: mongoose.Types.ObjectId;
    content: string;
    status: MessageStatus;
    createdAt: Date;
    updatedAt: Date;
}

/**
 * Message Schema - MongoDB schema for messages
 */
const MessageSchema = new Schema<IMessage>(
    {
        conversationId: {
            type: Schema.Types.ObjectId,
            ref: 'Conversation',
            required: [true, 'Conversation ID is required']
        },
        sender: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Sender is required']
        },
        receiver: {
            type: Schema.Types.ObjectId,
            ref: 'User',
            required: [true, 'Receiver is required']
        },
        content: {
            type: String,
            required: [true, 'Message content is required'],
            trim: true,
            maxlength: [5000, 'Message cannot exceed 5000 characters']
        },
        status: {
            type: String,
            enum: Object.values(MessageStatus),
            default: MessageStatus.SENT
        }
    },
    {
        timestamps: true
    }
);

/**
 * Indexes for better query performance
 */
MessageSchema.index({ conversationId: 1, createdAt: -1 });
MessageSchema.index({ sender: 1, receiver: 1 });
MessageSchema.index({ status: 1 });

export const Message = mongoose.model<IMessage>('Message', MessageSchema);
