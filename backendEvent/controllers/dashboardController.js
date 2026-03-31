import Event from "../models/eventModel.js";
import Registration from "../models/viewRegistration.js";

export const getAdminDashboard = async (req, res) => {
  try {
    const totalEvents = await Event.countDocuments();
    const totalRegistrations = await Registration.countDocuments();
    // Sum all tickets.sold for all events
    const eventsAll = await Event.find({}, { tickets: 1 });
    const totalTicketsSold = eventsAll.reduce((sum, event) => {
      return sum + (event.tickets?.reduce((tSum, t) => tSum + (t.sold || 0), 0) || 0);
    }, 0);

    const events = await Event.find()
      .sort({ date: 1 })
      .limit(10)
      .select("title type date location totalTickets tickets");

    res.status(200).json({
      stats: {
        totalEvents,
        totalRegistrations,
        totalTicketsSold,
      },
      events,
    });
  } catch (error) {
    res.status(500).json({ message: "Dashboard fetch failed" });
  }
};
