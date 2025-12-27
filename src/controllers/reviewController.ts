/// <reference path="../types/express/index.d.ts" />

import { Request, Response } from 'express';
import Review from '../models/Review';

export const listReviews = async (req: Request, res: Response) => {
  try {
    const reviews = await Review.find({ event: req.params.eventId });
    res.status(200).json({
     status: 'success',
     data: {
       reviews,
     },
   });
 } catch (err) {
   res.status(400).json({
     status: 'fail',
     message: err,
   });
 }
};

export const createReview = async (req: Request, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        status: 'fail',
        message: 'Unauthorized. Please log in to post a review.',
      });
    }
    const newReview = await Review.create({
      ...req.body,
      user: req.user.id,
      event: req.params.eventId,
    });
    res.status(201).json({
      status: 'success',
      data: {
        review: newReview,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: 'fail',
      message: err,
    });
  }
};
