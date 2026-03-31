import asyncHandler from 'express-async-handler';
import Event from '../models/eventModel.js';

// Create new event
export const createEvent = asyncHandler(async (req, res) => {
  const { title, type, date, location, organizer, totalTickets, tickets } = req.body;
  if (!title || !type || !date || !location || !organizer) {
    res.status(400);
    throw new Error('All fields are required (title, type, date, location, organizer)');
  }
  const event = await Event.create({ title, type, date, location, organizer, totalTickets, tickets });
  res.status(201).json(event);
});

// Get all events
export const getEvents = asyncHandler(async (req, res) => {
  const events = await Event.find().sort({ date: 1 });
  res.json(events);
});

// Update event
export const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.eventId);
  if (!event) {
    res.status(404);
    throw new Error('Event not found');
  }
  const updatedEvent = await Event.findByIdAndUpdate(req.params.eventId, req.body, { new: true });
  res.json(updatedEvent);
});

// controllers/eventController.js
export const getEventById = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.eventId).lean();
  if (!event) return res.status(404).json({ message: "Event not found" });
  res.json(event);
});


// Delete event
export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findByIdAndDelete(req.params.eventId);
  if (!event) {
    res.status(404);
    throw new Error('Event not found');
  }
  res.json({ message: 'Event removed' });
});

export const getAllEvents = async (req, res) => {
  try {
    const images = await image.find();
    res.status(200).json(images);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
