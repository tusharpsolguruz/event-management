
import { Schema, model, Document } from 'mongoose';

export interface ITicket extends Document {
    order: Schema.Types.ObjectId;
    user: Schema.Types.ObjectId;
    event: Schema.Types.ObjectId;
    ticketCode: string; 
    qrCodeUrl?: string; 
    isUsed: boolean;
}

const ticketSchema = new Schema<ITicket>({
    order: {
        type: Schema.Types.ObjectId,
        ref: 'Order',
        required: true,
    },
    user: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    event: {
        type: Schema.Types.ObjectId,
        ref: 'Event',
        required: true,
    },
    ticketCode: {
        type: String,
        required: true,
        unique: true,
    },
    qrCodeUrl: {
        type: String,
    },
    isUsed: {
        type: Boolean,
        default: false,
    },
}, {
    timestamps: true,
});

export default model<ITicket>('Ticket', ticketSchema);
