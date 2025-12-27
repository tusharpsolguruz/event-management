import { Router } from 'express';
import { uploadMedia } from '../controllers/mediaController';
import upload from '../utils/upload';
import { auth, role } from '@/middleware/auth';

const router = Router();

router.post(
  '/upload',
  auth,
  role(['organizer']),
  upload.single('image'),
  uploadMedia,
);

export default router;
