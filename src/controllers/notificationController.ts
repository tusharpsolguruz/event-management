/// <reference path="../types/express/index.d.ts" />

import { Request, Response, NextFunction } from 'express';
import Notification from '../models/Notification';
import catchAsync from '../utils/catchAsync';
import AppError from '../utils/AppError';

export const listNotifications = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new AppError('Unauthorized. Please log in to view your notifications.', 401));
  }
  const notifications = await Notification.find({ user: req.user.id });
  res.status(200).json({
   status: true,
   message: 'Notifications listed successfully',
   data: {
     notifications,
   },
 });
});

export const markAsRead = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const notification = await Notification.findById(req.params.id);
  if (notification) {
    notification.isRead = true;
    await notification.save();
  }
  res.status(200).json({
    status: true,
    message: 'Notification marked as read',
    data: {
      notification,
    },
  });
});
