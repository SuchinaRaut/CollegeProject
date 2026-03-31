import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: false,
    },

    email: {
        type: String,
        required: true,
        unique: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },

    password: {
        type: String,
        required: [true, "Password is required"],
    },
    roles: {
        type: ["Bride", "Groom", "Shared"],
        default: ["Shared"]
    },
    isAdmin: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('User', userSchema);
