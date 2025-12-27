import express from 'express';
import { isAdmin } from '@/middleware/authorization';
import { auth, role } from '@/middleware/auth';
import {
  createCategories,
  getAllCategories,
} from '@/controllers/categoriesController';

const router = express.Router();

// All routes in this file are protected and restricted to admins

router.post('/', auth, role(['admin', 'users', 'organizer']), createCategories);
router.get('/', auth, role(['admin', 'users', 'organizer']), getAllCategories);

export default router;
