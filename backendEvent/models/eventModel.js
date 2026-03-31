import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
  name: { type: String, required: true },     // Regular, VIP, Early Bird
  price: { type: Number, required: true },    // 0 for free events
  quantity: { type: Number, required: true },
  sold: { type: Number, default: 0 }
});

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, required: true }, // Business, Music, Conference
    date: { type: Date, required: true },
    location: { type: String, required: true },
    organizer: { type: String, required: true, default: "" },
    totalTickets: { type: Number, default: 0 },
    image: {type: String,default: ""},
    tickets: [ticketSchema]   // 🔥 multiple ticket types
  },
  { timestamps: true }
);

export default mongoose.model('Event', eventSchema);
