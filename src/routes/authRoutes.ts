
import { Router } from 'express';
import { register, login, verifyEmail, forgotPassword, resetPassword, verifyToken } from '../controllers/authController';
import { auth } from '../middleware/auth';

const router = Router();

router.post('/register', register);
router.post('/verify-email', verifyEmail);
router.post('/login', login);
router.post('/forgot-password', forgotPassword);
router.post('/reset-password', resetPassword);
router.get('/verify-token', auth, verifyToken);

export default router;
