import asyncHandler from 'express-async-handler';
import EventRequest from '../models/eventRequestModel.js';

export const createRequest = asyncHandler(async (req, res) => {
  try {
    const request = await EventRequest.create({
      ...req.body,
      user: req.user.id,
    });

    res.status(201).json({
      message: "Event request created. Please complete payment.",
      request,
    });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export const viewRequest = asyncHandler(async (req, res) => {
  const requests = await EventRequest.find().populate('user');
  res.json({ requests });
});

export const approveRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const request = await EventRequest.findById(id);
  if (!request) return res.status(404).json({ message: 'Request not found' });

  if (request.adminStatus === 'APPROVED') {
    return res.status(400).json({ message: 'Request already approved' });
  }

  if (request.paymentStatus !== 'PAID') {
    return res.status(400).json({ message: 'Cannot approve until payment is complete' });
  }

  request.adminStatus = 'APPROVED';
  await request.save();

  res.status(200).json({ message: 'Request approved', request });
});

// Decline event request
export const declineRequest = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const request = await EventRequest.findById(id);
  if (!request) return res.status(404).json({ message: 'Request not found' });
  if (request.adminStatus === 'REJECTED') {
    return res.status(400).json({ message: 'Request already declined' });
  }
  request.adminStatus = 'REJECTED';
  await request.save();
  res.status(200).json({ message: 'Request declined', request });
});
// Get all event requests with user info (for admin dashboard)
export const getAllEventRequests = asyncHandler(async (req, res) => {
  const requests = await EventRequest.find().populate('user', 'name email');
  res.status(200).json({ requests });
});
// Mark payment as successful
export const paymentSuccess = asyncHandler(async (req, res) => {
  const { eventRequestId } = req.body;
  if (!eventRequestId) {
    console.log("[paymentSuccess] Missing eventRequestId");
    return res.status(400).json({ message: "Missing eventRequestId" });
  }
  const request = await EventRequest.findById(eventRequestId);
  if (!request) {
    console.log(`[paymentSuccess] Request not found for id: ${eventRequestId}`);
    return res.status(404).json({ message: "Request not found" });
  }
  request.paymentStatus = "PAID";
  await request.save();
  // --- Update event ticket sold count ---
  try {
    const Event = (await import('../models/eventModel.js')).default;
    // For each ticket in the request, update the corresponding event ticket sold
    if (request.eventId && request.tickets && Array.isArray(request.tickets)) {
      const event = await Event.findById(request.eventId);
      if (event) {
        let updated = false;
        request.tickets.forEach(reqTicket => {
          const eventTicket = event.tickets.find(t => t.name === reqTicket.name);
          if (eventTicket && reqTicket.quantity > 0) {
            eventTicket.sold += reqTicket.quantity;
            updated = true;
          }
        });
        if (updated) await event.save();
      }
    }
  } catch (err) {
    console.error('Failed to update event ticket sold count:', err);
  }
  console.log(`[paymentSuccess] Updated paymentStatus to PAID for id: ${eventRequestId}`);
  res.status(200).json({ message: "Payment status updated to PAID", request });
});

// Get all event requests for the current user
export const getMyEventRequests = asyncHandler(async (req, res) => {
  try {
    const requests = await EventRequest.find({ user: req.user.id });
    res.status(200).json({ requests });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});