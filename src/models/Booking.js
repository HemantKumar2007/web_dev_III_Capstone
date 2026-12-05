const mongoose = require('mongoose');
const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  show: { type: mongoose.Schema.Types.ObjectId, ref: 'Show', required: true },
  quantity: { type: Number, required: true, min: 1, max: 10 },
  totalAmount: { type: Number, required: true, min: 0 },
  status: { type: String, enum: ['confirmed', 'cancelled'], default: 'confirmed' },
  bookingCode: { type: String, unique: true, required: true }
}, { timestamps: true });
module.exports = mongoose.model('Booking', bookingSchema);
