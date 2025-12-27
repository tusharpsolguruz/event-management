
import { Schema, model, Document } from 'mongoose';

export enum OrderStatus {
    PENDING = 'PENDING',
    CONFIRMED = 'CONFIRMED',
    CANCELLED = 'CANCELLED',
}

export interface IOrder extends Document {
    user: Schema.Types.ObjectId;
    event: Schema.Types.ObjectId;
    quantity: number;
    totalAmount: number;
    status: OrderStatus;
}

const orderSchema = new Schema<IOrder>({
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
    quantity: {
        type: Number,
        required: true,
        min: 1,
    },
    totalAmount: {
        type: Number,
        required: true,
    },
    status: {
        type: String,
        enum: Object.values(OrderStatus),
        default: OrderStatus.CONFIRMED,
    },
}, {
    timestamps: true,
});

export default model<IOrder>('Order', orderSchema);
