import mongoose from 'mongoose';

const registrationSchema = mongoose.Schema(
  {
    eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ticketType: { type: String, required: true },
    quantity: { type: Number, required: true },
    totalPrice: { type: Number, required: true },
    status: { type: String, default:'Pending' }, // Confirmed, Pending, Cancelled
  },
  { timestamps: true }
);

const Registration = mongoose.model('Registration', registrationSchema);
export default Registration;
