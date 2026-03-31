import mongoose from "mongoose";

const ticketSchema = new mongoose.Schema({
  name: { type: String, required: true },     // Regular, VIP, Early Bird
  price: { type: Number, required: true },    // 0 for free events
  quantity: { type: Number, required: true }
});

const eventRequestSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },

  title: String,
  type: String,
  date: String,
  location: String,
  description: String,
  tickets: [ticketSchema],

  postingFee: {
    type: Number,
    default: 2000
  },

  transaction_uuid:{ type:String,required:false},

  paymentStatus: {
    type: String,
    enum: ["PENDING", "PAID", "FAILED"],
    default: "PENDING"
  },

  adminStatus: {
    type: String,
    enum: ["PENDING", "APPROVED", "REJECTED"],
    default: "PENDING"
  }
}, { timestamps: true });

export default mongoose.model("EventRequest", eventRequestSchema);
