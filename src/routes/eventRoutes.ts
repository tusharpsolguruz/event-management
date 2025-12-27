import { Router } from 'express';
import {
    listEvents,
    getEvent,
    createEvent,
    updateEvent,
    deleteEvent,
    listAttendees,
    getMyEvents,
    getUpcomingEvents,
} from '../controllers/eventController';
import { isOrganizer } from '@/middleware/authorization';


const router = Router();

// Public routes
router.get('/', listEvents);
router.get('/upcoming', getUpcomingEvents);
router.get('/:id', getEvent);

// Protected routes for organizers


router.get('/my-events', isOrganizer, getMyEvents);
router.post('/', isOrganizer, createEvent);
router.put('/:id', isOrganizer, updateEvent);
router.delete('/:id', isOrganizer, deleteEvent);
router.get('/:id/attendees', isOrganizer, listAttendees);

export default router;
