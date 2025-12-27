
import { Schema, model, Document } from 'mongoose';

export interface IToken extends Document {
    user: Schema.Types.ObjectId;
    jwtToken: string;
    fcmToken?: string;
    expiresAt: Date;
}

const tokenSchema = new Schema<IToken>({
    user: {
        type: Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    jwtToken: {
        type: String,
        required: true,
        unique: true,
    },
    fcmToken: {
        type: String,
        required: false,
    },
    expiresAt: {
        type: Date,
        required: true,
    }
}, {
    timestamps: true // Adds createdAt and updatedAt
});

// Add a TTL index to automatically delete documents when they expire
tokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });


export default model<IToken>('Token', tokenSchema);
