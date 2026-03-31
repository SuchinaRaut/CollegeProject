// controllers/adminController.js
import asyncHandler from 'express-async-handler';
import Registration from '../models/viewRegistration.js';
import Event from '../models/eventModel.js';

export const createRegistration = asyncHandler(async (req, res) => {
  const { ticketType, quantity } = req.body;
  const userId = req.user.id;
  const eventId = req.params.eventId;

  const event = await Event.findById(eventId); // now this will work
  if (!event) return res.status(404).json({ message: "Event not found" });

  const ticket = event.tickets.find(t => t.name === ticketType);
  if (!ticket) return res.status(400).json({ message: "Invalid ticket type" });

  const available = ticket.quantity - ticket.sold;
  if (quantity > available) {
    return res.status(400).json({ message: `Only ${available} tickets left` });
  }

  ticket.sold += quantity;
  await event.save();

  const registration = await Registration.create({
    eventId,
    userId,
    ticketType,
    quantity,
    totalPrice: ticket.price * quantity,
    status: "Pending",
  });

  res.status(201).json({ message: "Registration successful", registration, event });
});


export const getEventRegistrations = asyncHandler(async (req, res) => {
  const { eventId } = req.params;
  const registrations = await Registration.find({ eventId })
    .populate('userId', 'name email') // get user info
    .lean();

  res.status(200).json({
    eventId,
    totalRegistrations: registrations.length,
    registrations,
  });
});

export const getMyTickets = asyncHandler(async (req, res) => {
  const tickets = await Registration.find({ userId: req.user.id })
    .populate("eventId", "title type date location") // <-- IMPORTANT
    .lean();

  res.status(200).json({ tickets }); // now tickets have event info
});

// Admin confirms registration
export const approveRegistration = asyncHandler(async (req, res) => {
  const { registrationId } = req.params;

  const registration = await Registration.findById(registrationId).populate("eventId");
  if (!registration) return res.status(404).json({ message: "Registration not found" });

  if (registration.status === "Confirmed") {
    return res.status(400).json({ message: "Registration already confirmed" });
  }

  const ticket = registration.eventId.tickets.find(t => t.name === registration.ticketType);
  const available = ticket.quantity - ticket.sold;

  if (registration.quantity > available) {
    return res.status(400).json({ message: `Not enough tickets available. Only ${available} left.` });
  }

  // Update ticket sold
  ticket.sold += registration.quantity;
  await registration.eventId.save();

  // Confirm registration
  registration.status = "Confirmed";
  await registration.save();

  res.status(200).json({ message: "Registration confirmed", registration });
});

