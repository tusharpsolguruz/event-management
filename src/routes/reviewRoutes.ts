
import { Router } from 'express';
import { createReview } from '../controllers/reviewController';
import { auth } from '../middleware/auth';

const router = Router();

router.post('/', auth, createReview);

export default router;
