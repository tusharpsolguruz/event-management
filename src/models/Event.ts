
import { Schema, model, Document } from 'mongoose';

export enum EventStatus {
    PENDING = 'PENDING',
    APPROVED = 'APPROVED',
    REJECTED = 'REJECTED',
    CANCELLED = 'CANCELLED',
}

export interface IEvent extends Document {
    title: string;
    description: string;
    startDate: Date;
    endDate: Date;
    location: string;
    organizer: Schema.Types.ObjectId;
    category: Schema.Types.ObjectId;
    price: number;
    capacity: number;
    attendees: Schema.Types.ObjectId[];
    status: EventStatus;
    image: Schema.Types.ObjectId;
}

const eventSchema = new Schema<IEvent>({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    description: {
        type: String,
        required: true,
    },
    startDate: {
        type: Date,
        required: true,
    },
    endDate: {
        type: Date,
        required: true,
    },
    location: {
        type: String,
        required: true,
    },
    organizer: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    category: {
        type: Schema.Types.ObjectId,
        ref: 'Category',
        required: true,
    },
    price: {
        type: Number,
        required: true,
        min: 0,
    },
    capacity: {
        type: Number,
        required: true,
        min: 1,
    },
    attendees: [{
        type: Schema.Types.ObjectId,
        ref: 'User',
    }],
    status: {
        type: String,
        enum: Object.values(EventStatus),
        default: EventStatus.PENDING,
    },
    image: {
        type: Schema.Types.ObjectId,
        ref: 'Media',
        required: true,
    },
}, {
    timestamps: true,
});

export default model<IEvent>('Event', eventSchema);
