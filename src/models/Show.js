const mongoose = require('mongoose');
const showSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true },
  category: { type: String, required: true, enum: ['Movie', 'Concert', 'Sports', 'Theatre', 'Workshop', 'Other'] },
  venue: { type: String, required: true },
  city: { type: String, required: true },
  date: { type: Date, required: true },
  price: { type: Number, required: true, min: 0 },
  totalSeats: { type: Number, required: true, min: 1 },
  availableSeats: { type: Number, required: true, min: 0 },
  image: { type: String, default: '' },
  status: { type: String, enum: ['published', 'cancelled'], default: 'published' }
}, { timestamps: true });
showSchema.index({ city: 1, date: 1, category: 1 });
module.exports = mongoose.model('Show', showSchema);
