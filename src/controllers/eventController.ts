/// <reference path="../types/express/index.d.ts" />

import { Request, Response, NextFunction } from 'express';
import Event, { EventStatus, IEvent } from '../models/Event';
import Order, { IOrder } from '../models/Order';
import User, { IUser } from '../models/User';
import Notification from '../models/Notification';
import catchAsync from '../utils/catchAsync';
import AppError from '../utils/AppError';
import { FilterQuery } from 'mongoose';

export const listEvents = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const { page = 1, limit = 10, search = '' } = req.query;
  const pageNum = parseInt(page as string, 10);
  const limitNum = parseInt(limit as string, 10);
  const skip = (pageNum - 1) * limitNum;

  let query: FilterQuery<IEvent> = { status: EventStatus.APPROVED };

  if (search) {
      const searchRegex = new RegExp(search as string, 'i');
      query = {
          ...query,
          $or: [
              { title: searchRegex },
              { description: searchRegex },
              { location: searchRegex }
          ],
      };
  }

  const events = await Event.find(query)
      .populate('organizer', 'name')
      .populate('image')
      .skip(skip)
      .limit(limitNum);

  const totalEvents = await Event.countDocuments(query);
  const totalPages = Math.ceil(totalEvents / limitNum);

  res.status(200).json({
      status: true,
      message: 'Events Listed Successfully.',
      data: {
          events,
          pagination: {
              totalEvents,
              totalPages,
              currentPage: pageNum,
              limit: limitNum,
          },
      },
  });
});

export const getMyEvents = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
        return next(new AppError('Unauthorized. Please log in.', 401));
    }
    const { status } = req.query as { status: string };
    const organizerId = req.user.id;
    const now = new Date();
    
    let query: FilterQuery<IEvent> = { organizer: organizerId };

    if (status === 'upcoming') {
        query.startDate = { $gt: now };
    } else if (status === 'live') {
        query.startDate = { $lte: now };
        query.endDate = { $gte: now };
    } else if (status === 'recent') {
        query.endDate = { $lt: now };
    } else {
        return next(new AppError("Please provide a valid status query parameter: 'upcoming', 'live', or 'recent'.", 400));
    }

    const events = await Event.find(query).populate('image');

    res.status(200).json({
        status: true,
        message: `Successfully fetched your ${status} events.`,
        data: {
            events,
        },
    });
});

export const getUpcomingEvents = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const now = new Date();
    const events = await Event.find({ startDate: { $gt: now }, status: EventStatus.APPROVED }).populate('organizer', 'name').populate('image');
    
    res.status(200).json({
        status: true,
        message: 'Upcoming events fetched successfully.',
        data: {
            events,
        },
    });
});


export const getEvent = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const event = await Event.findById(req.params.id).populate('organizer', 'name').populate('image');

  if (!event || event.status !== EventStatus.APPROVED) {
      return next(new AppError('Event not found or not available.', 404));
  }

  res.status(200).json({
    status: true,
    message: `Event \"${event.title}\" Fetched Successfully.`,
    data: {
      event,
    },
  });
});

export const createEvent = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
      return next(new AppError('Unauthorized. Please log in to create an event.', 401));
  }
  const { title, description, date, location, capacity, price, mediaId } = req.body;

  if(!mediaId) {
    return next(new AppError('Media ID is required.', 400));
  }

  const eventDate = new Date(date);
  if (eventDate <= new Date()) {
    return next(new AppError('Event date must be in the future.', 400));
  }

  if (capacity <= 0) {
    return next(new AppError('Capacity must be a positive number.', 400));
  }

  const existingEvent = await Event.findOne({ title, date, organizer: req.user.id });
  if (existingEvent) {
    return next(new AppError('An event with the same title and date by you already exists.', 409));
  }

  const newEvent = await Event.create({
    ...req.body,
    organizer: req.user.id,
    image: mediaId,
  });
  
  const admins = await User.find({ role: 'admin' });
  const notifications = admins.map((admin: IUser) => ({
    user: admin.id,
    title: 'New Event For Approval',
    message: `A new event \"${newEvent.title}\" has been created and is waiting for approval.`,
  }));

  if (notifications.length > 0) {
    await Notification.insertMany(notifications);
  }

  res.status(201).json({
    status: true,
    message: 'Event Created Successfully',
    data: {
      event: newEvent,
    },
  });
});

export const updateEvent = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const event = await Event.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  if (!event) {
    return next(new AppError('Event not found.', 404));
  }

  res.status(200).json({
    status: true,
    message:'Event Updated Successfully.',
    data: {
      event,
    },
  });
});

export const deleteEvent = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const event = await Event.findByIdAndDelete(req.params.id);

  if (!event) {
    return next(new AppError('Event not found.', 404));
  }

  res.status(200).json({
    status: true,
    message:'Event Deleted Successfully.',
    data: null,
  });
});

export const updateEventStatus = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
 const event = await Event.findByIdAndUpdate(req.params.id, { status: req.body.status }, {
   new: true,
   runValidators: true,
 });

 if (!event) {
  return next(new AppError('Event not found.', 404));
}

 res.status(200).json({
   status: true,
   message:'Event Status Updated Successfully.',
   data: {
     event,
   },
 });
});

export const listAttendees = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const orders = await Order.find({ event: req.params.id }).populate<{ user: IUser }>('user', 'name email');
  res.status(200).json({
    status: true,
    message:'Event Attendees Listed Successfully.',
    data:{
      attendees: orders.map(order => order.user)
    }
  });
});
