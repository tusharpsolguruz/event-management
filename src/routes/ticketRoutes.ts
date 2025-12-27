
import { Router } from 'express';
import { listTickets } from '../controllers/ticketController';
import { auth } from '../middleware/auth';

const router = Router();

router.get('/', auth, listTickets);

export default router;
