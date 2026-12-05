const crypto = require('crypto');
const Booking = require('../models/Booking');
const Show = require('../models/Show');
const eventBus = require('../events/eventBus');
const { sendBookingConfirmation } = require('../services/emailService');
const asyncHandler = require('../utils/asyncHandler');

exports.create = asyncHandler(async (req, res) => {
  const quantity = Number(req.body.quantity);
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) return res.status(400).json({ message: 'Choose between 1 and 10 tickets.' });
  const show = await Show.findOneAndUpdate(
    { _id: req.params.showId, status: 'published', date: { $gt: new Date() }, availableSeats: { $gte: quantity } },
    { $inc: { availableSeats: -quantity } }, { new: true }
  );
  if (!show) return res.status(409).json({ message: 'Show unavailable or not enough seats.' });
  try {
    const booking = await Booking.create({ user: req.user.id, show: show.id, quantity, totalAmount: show.price * quantity, bookingCode: `BMS-${crypto.randomBytes(4).toString('hex').toUpperCase()}` });
    eventBus.emit('booking:created', { showId: show.id, availableSeats: show.availableSeats });
    let email;
    try { email = await sendBookingConfirmation({ user: req.user, booking, show }); }
    catch (err) { console.error('Email delivery failed:', err.message); email = { sent: false, reason: 'Email delivery failed; booking is still confirmed.' }; }
    res.status(201).json({ message: 'Booking confirmed.', booking, email });
  } catch (err) {
    await Show.findByIdAndUpdate(show.id, { $inc: { availableSeats: quantity } });
    throw err;
  }
});
exports.mine = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user.id }).populate('show').sort({ createdAt: -1 });
  res.json({ count: bookings.length, bookings });
});
exports.cancel = asyncHandler(async (req, res) => {
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id });
  if (!booking) return res.status(404).json({ message: 'Booking not found.' });
  if (booking.status === 'cancelled') return res.status(400).json({ message: 'Booking is already cancelled.' });
  booking.status = 'cancelled'; await booking.save();
  const show = await Show.findByIdAndUpdate(booking.show, { $inc: { availableSeats: booking.quantity } }, { new: true });
  eventBus.emit('booking:cancelled', { showId: booking.show.toString(), availableSeats: show?.availableSeats });
  res.json({ message: 'Booking cancelled.', booking });
});
exports.adminList = asyncHandler(async (req, res) => {
  const bookings = await Booking.find().populate('user', 'name email').populate('show').sort({ createdAt: -1 });
  res.json({ count: bookings.length, bookings });
});
