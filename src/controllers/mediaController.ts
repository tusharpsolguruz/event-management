import { Request, Response, NextFunction } from 'express';
import catchAsync from '../utils/catchAsync';
import AppError from '../utils/AppError';
import Media from '../models/Media';

export const uploadMedia = catchAsync(
  async (req: Request, res: Response, next: NextFunction) => {
    console.log('Request file:', req);
    if (!req.user) {
      return next(
        new AppError('Unauthorized. Please log in to upload an image.', 401),
      );
    }

    if (!req.file) {
      return next(new AppError('Please upload an image.', 400));
    }

    const newMedia = await Media.create({
      base_url: req.file.path.split('/').slice(0, 3).join('/'),
      root: req.file.path.split('/')[3],
      folder: req.file.path.split('/')[4],
      name: req.file.path.split('/').slice(5).join('/'),
    });

    res.status(201).json({
      status: true,
      message: 'Media uploaded successfully.',
      data: {
        mediaId: newMedia._id,
      },
    });
  },
);
