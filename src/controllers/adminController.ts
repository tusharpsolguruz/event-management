/// <reference path="../types/express/index.d.ts" />

import { Request, Response, NextFunction } from 'express';
import Event, { EventStatus } from '../models/Event';
import Notification from '../models/Notification';
import catchAsync from '../utils/catchAsync';
import AppError from '../utils/AppError';

export const approveEvent = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const event = await Event.findById(req.params.id).populate('organizer');
    if (!event) {
        return next(new AppError('Event not found', 404));
    }
    event.status = EventStatus.APPROVED;
    await event.save();

    // Create notification
    const notification = new Notification({
        user: event.organizer,
        title: 'Event Approved',
        message: `Your event \"${event.title}\" has been approved.`,
    });
    await notification.save();

    res.status(200).json({ 
        status: true, 
        message: 'Event approved successfully' 
    });
});

export const cancelEvent = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const event = await Event.findById(req.params.id).populate('organizer');
    if (!event) {
        return next(new AppError('Event not found', 404));
    }
    event.status = EventStatus.CANCELLED;
    await event.save();

    // Create notification
    const notification = new Notification({
        user: event.organizer,
        title: 'Event Cancelled',
        message: `Your event \"${event.title}\" has been cancelled.`,
    });
    await notification.save();

    res.status(200).json({ 
        status: true,
        message: 'Event cancelled successfully' 
    });
});