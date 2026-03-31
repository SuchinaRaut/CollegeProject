import { purchaseTickets } from '../controllers/ticketController.js';

import express from 'express';
import { createEvent, getEvents, updateEvent, deleteEvent,getEventById,getAllEvents} from '../controllers/eventController.js';
import ValidateToken from '../middleware/privateRoute.js';

const router = express.Router();

router.get("/image", getAllEvents);

// CRUD routes
router.post('/', ValidateToken ,createEvent);
router.get('/',ValidateToken, getEvents);

// Ticket purchase endpoint
router.post('/purchase', purchaseTickets);

router.get('/:eventId',ValidateToken, getEventById);
router.put('/:eventId', ValidateToken,updateEvent);
router.delete('/:eventId',ValidateToken, deleteEvent);


export default router;
