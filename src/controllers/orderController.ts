/// <reference path="../types/express/index.d.ts" />

import { Request, Response, NextFunction } from 'express';
import Order from '../models/Order';
import catchAsync from '../utils/catchAsync';
import AppError from '../utils/AppError';

export const listOrders = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new AppError('Unauthorized. Please log in to view your orders.', 401));
  }
  const orders = await Order.find({ user: req.user.id });
  res.status(200).json({
    status: true,
    message: 'Orders retrieved successfully',
    data: {
      orders,
    },
  });
});

export const getOrder = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const order = await Order.findById(req.params.id);

  if (!order) {
    return next(new AppError('Order not found', 404));
  }

  // Optional: Add authorization check to ensure the user owns the order
  // if (order.user.toString() !== req.user.id) {
  //   return next(new AppError('You are not authorized to view this order', 403));
  // }

  res.status(200).json({
    status: true,
    message: 'Order retrieved successfully',
    data: {
      order,
    },
  });
});

export const createOrder = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  if (!req.user) {
    return next(new AppError('Unauthorized. Please log in to create an order.', 401));
  }
  const newOrder = await Order.create({
    ...req.body,
    user: req.user.id,
  });
  res.status(201).json({
    status: true,
    message: 'Order created successfully',
    data: {
      order: newOrder,
    },
  });
});
