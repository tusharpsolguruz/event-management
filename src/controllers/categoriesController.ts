/// <reference path="../types/express/index.d.ts" />

import Category from '@/models/Category';
import { Request, Response } from 'express';

export const createCategories = async (req: Request, res: Response) => {
  try {
    const newCategory = await Category.create(req.body);
    res.status(201).json({
      status: true,
      message: 'Category created successfully',
      data: {
        category: newCategory,
      },
    });
  } catch (err) {
    res.status(400).json({
      status: false,
      message: err,
    });
  }
};

export const getAllCategories = async (req: Request, res: Response) => {
  try {
    const categories = await Category.find();
    res.status(200).json({
      status: true,
      message: 'Categories retrieved successfully',
      data: categories, // ✅ Directly return array here
    });
  } catch (err) {
    res.status(400).json({
      status: false,
      message: err instanceof Error ? err.message : 'Something went wrong',
    });
  }
};
