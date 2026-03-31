
import express from "express";
import axios from "axios";
import EventRequest from "../models/eventRequestModel.js";
import Registration from "../models/viewRegistration.js";
import Event from "../models/eventModel.js";

const router = express.Router();

router.post("/verify-esewa", async (req, res) => {
  const { transaction_uuid, total_amount } = req.body;

  try {
    // 1️⃣ Verify with eSewa server
    const verification = await axios.post(
      "https://rc.esewa.com.np/epay/transrec",
      null,
      {
        params: {
          amt: total_amount,
          rid: transaction_uuid,
          pid: "EPAYTEST",
          scd: "EPAYTEST"
        }
      }
    );


    if (verification.data.includes("Success")) {
      // 2️⃣ Update EventRequest paymentStatus
      const eventRequest = await EventRequest.findOneAndUpdate(
        { transaction_uuid },
        { paymentStatus: "PAID" },
        { new: true }
      );

      // 3️⃣ Create Registration(s) for each ticket type in the event request
      if (eventRequest) {
        // Find the Event by title, type, date, location (or add eventId to EventRequest for better linking)
        const event = await Event.findOne({
          title: eventRequest.title,
          type: eventRequest.type,
          date: new Date(eventRequest.date),
          location: eventRequest.location
        });
        if (event) {
          for (const ticket of eventRequest.tickets) {
            await Registration.create({
              eventId: event._id,
              userId: eventRequest.user,
              ticketType: ticket.name,
              quantity: ticket.quantity,
              totalPrice: ticket.price * ticket.quantity,
              status: "Pending"
            });
          }
        }
      }
      return res.json({ message: "Payment verified and tickets created" });
    }

    return res.status(400).json({ message: "Payment verification failed" });

  } catch (err) {
    res.status(500).json({ message: "eSewa verification error" });
  }
});

export default router;
