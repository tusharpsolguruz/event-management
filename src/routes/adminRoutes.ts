import express from 'express';
import { approveEvent, cancelEvent } from '../controllers/adminController';
import { isAdmin } from '@/middleware/authorization';

const router = express.Router();

// All routes in this file are protected and restricted to admins

router.patch('/events/:id/approve', isAdmin,approveEvent);
router.patch('/events/:id/cancel', isAdmin,cancelEvent);

export default router;
