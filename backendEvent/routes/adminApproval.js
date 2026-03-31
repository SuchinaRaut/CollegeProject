import express from "express";
import EventRequest from "../models/EventRequest.js";
import adminMiddleware from "../middleware/admin.js";

const router = express.Router();

// Get all PAID requests
router.get("/event-requests", adminMiddleware, async (req, res) => {
  const events = await EventRequest.find({
    paymentStatus: "PAID",
    adminStatus: "PENDING"
  }).populate("user", "name email");

  res.json(events);
});

// Approve event
router.put("/event-requests/:id/approve", adminMiddleware, async (req, res) => {
  await EventRequest.findByIdAndUpdate(req.params.id, {
    adminStatus: "APPROVED"
  });

  res.json({ message: "Event approved" });
});

// Reject event
router.put("/event-requests/:id/reject", adminMiddleware, async (req, res) => {
  await EventRequest.findByIdAndUpdate(req.params.id, {
    adminStatus: "REJECTED"
  });

  res.json({ message: "Event rejected" });
});

export default router;
