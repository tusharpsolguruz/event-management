/// <reference path="../types/express/index.d.ts" />

import { Request, Response } from 'express';
import User from '../models/User';

export const listUsers = async (req: Request, res: Response) => {
  try {
    const users = await User.find();
    res.status(200).json({
      status: true,
      message: 'Users retrieved successfully',
      data: {
        users,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: false,
      message: err,
    });
  }
};

export const getUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    res.status(200).json({
      status: true,
      message: 'User retrieved successfully',
      data: {
        user,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: false,
      message: err,
    });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.status(200).json({
      status: true,
      message: 'User updated successfully',
      data: {
        user,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: false,
      message: err,
    });
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({
      status: true,
      message: 'User deleted successfully',
      data: null,
    });
  } catch (err) {
    res.status(400).json({
      status: false,
      message: err,
    });
  }
};
