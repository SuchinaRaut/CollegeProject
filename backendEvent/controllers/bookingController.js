// Admin: Confirm a booking (decrease ticket quantity)
export const confirmBooking = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const booking = await Booking.findById(bookingId).populate('event');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status === 'Confirmed') return res.status(400).json({ message: 'Booking already confirmed' });
    // Decrease ticket quantity for each ticket type
    const event = await Event.findById(booking.event._id);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    for (const bookedTicket of booking.tickets) {
      const eventTicket = event.tickets.find(t => t.name === (bookedTicket.name || bookedTicket.type));
      if (!eventTicket) return res.status(400).json({ message: `Ticket type ${bookedTicket.name || bookedTicket.type} not found in event` });
      if (eventTicket.quantity - eventTicket.sold < bookedTicket.quantity) {
        return res.status(400).json({ message: `Not enough tickets for ${eventTicket.name}` });
      }
      eventTicket.sold += bookedTicket.quantity;
    }
    await event.save();
    booking.status = 'Confirmed';
    await booking.save();
    res.json({ message: 'Booking confirmed and ticket quantity updated.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to confirm booking', error: err.message });
  }
};

// Admin: Reject a booking (no ticket change)
export const rejectBooking = async (req, res) => {
  try {
    const bookingId = req.params.id;
    const booking = await Booking.findById(bookingId);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    if (booking.status === 'Rejected') return res.status(400).json({ message: 'Booking already rejected' });
    booking.status = 'Rejected';
    await booking.save();
    res.json({ message: 'Booking rejected.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reject booking', error: err.message });
  }
};
import Booking from '../models/bookingModel.js';
import Event from '../models/eventModel.js';

// Create a new booking
export const bookEvent = async (req, res) => {
  try {
    const { eventId, tickets } = req.body;
    if (!req.user || (!req.user._id && !req.user.id)) {
      console.error('Booking error: req.user missing or invalid', req.user);
      return res.status(401).json({ message: 'User not authenticated. Please log in again.' });
    }
    const userId = req.user._id || req.user.id;
    // Check event exists
    const event = await Event.findById(eventId);
    if (!event) return res.status(404).json({ message: 'Event not found' });
    // Create booking
    const booking = await Booking.create({
      user: userId,
      event: eventId,
      tickets,
    });
    res.status(201).json({ message: 'Event booked successfully', booking });
  } catch (err) {
    console.error('Booking failed:', err);
    res.status(500).json({ message: 'Booking failed', error: err.message });
  }
};

// Get all bookings (admin)
export const getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find().populate('user event');
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch bookings', error: err.message });
  }
};

// Get user bookings
export const getUserBookings = async (req, res) => {
  try {
    const userId = req.user._id;
    const bookings = await Booking.find({ user: userId }).populate('event');
    res.json({ bookings });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch user bookings', error: err.message });
  }
};
