
import { Router } from 'express';
import { listNotifications } from '../controllers/notificationController';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, listNotifications);

export default router;
