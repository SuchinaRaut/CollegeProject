
import express from 'express';
import {bookEvent,getAllBookings,getUserBookings, confirmBooking, rejectBooking} from '../controllers/bookingController.js';
import privateRoute from '../middleware/privateRoute.js';
import {adminOnly} from '../middleware/adminOnly.js';
const router = express.Router();

// User books an event
router.post('/book', privateRoute, bookEvent);
// User gets their bookings
router.get('/my', privateRoute, getUserBookings);
// Admin gets all bookings
router.get('/all', privateRoute, adminOnly, getAllBookings);

// Admin confirm/reject booking
router.put('/:id/confirm', privateRoute, adminOnly, confirmBooking);
router.put('/:id/reject', privateRoute, adminOnly, rejectBooking);

export default router;
