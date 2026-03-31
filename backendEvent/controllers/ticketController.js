import asyncHandler from 'express-async-handler';
import Event from '../models/eventModel.js';

// Purchase tickets: decrease quantity, increase sold
export const purchaseTickets = asyncHandler(async (req, res) => {
  const { eventId, ticketName, quantity } = req.body;
  if (!eventId || !ticketName || !quantity || quantity <= 0) {
    return res.status(400).json({ message: 'Missing or invalid parameters' });
  }
  const event = await Event.findById(eventId);
  if (!event) return res.status(404).json({ message: 'Event not found' });
  const ticket = event.tickets.find(t => t.name === ticketName);
  if (!ticket) return res.status(404).json({ message: 'Ticket type not found' });
  if (ticket.quantity - ticket.sold < quantity) {
    return res.status(400).json({ message: 'Not enough tickets available' });
  }
  ticket.sold += quantity;
  // Optionally, you can also decrease available quantity if you want to track remaining
  // ticket.quantity -= quantity;
  await event.save();
  res.status(200).json({ message: 'Tickets purchased', event });
});