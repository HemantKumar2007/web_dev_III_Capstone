const Show = require('../models/Show');
const eventBus = require('../events/eventBus');
const asyncHandler = require('../utils/asyncHandler');

exports.list = asyncHandler(async (req, res) => {
  const filter = { status: 'published' };
  if (req.query.city) filter.city = new RegExp(escapeRegex(req.query.city), 'i');
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) filter.title = new RegExp(escapeRegex(req.query.search), 'i');
  const shows = await Show.find(filter).sort({ date: 1 });
  res.json({ count: shows.length, shows });
});
exports.getOne = asyncHandler(async (req, res) => {
  const show = await Show.findById(req.params.id);
  if (!show) return res.status(404).json({ message: 'Show not found.' });
  res.json({ show });
});
exports.create = asyncHandler(async (req, res) => {
  const { title, description, category, venue, city, date, price, totalSeats, image } = req.body;
  if (!title || !description || !category || !venue || !city || !date || price === undefined || !totalSeats) return res.status(400).json({ message: 'Please provide all required show fields.' });
  const show = await Show.create({ title, description, category, venue, city, date, price, totalSeats, availableSeats: totalSeats, image });
  res.status(201).json({ show });
});
exports.update = asyncHandler(async (req, res) => {
  const show = await Show.findById(req.params.id);
  if (!show) return res.status(404).json({ message: 'Show not found.' });
  const allowed = ['title','description','category','venue','city','date','price','image','status'];
  allowed.forEach(key => { if (req.body[key] !== undefined) show[key] = req.body[key]; });
  if (req.body.totalSeats !== undefined) {
    const sold = show.totalSeats - show.availableSeats;
    if (Number(req.body.totalSeats) < sold) return res.status(400).json({ message: 'Total seats cannot be less than already booked seats.' });
    show.totalSeats = Number(req.body.totalSeats); show.availableSeats = show.totalSeats - sold;
  }
  await show.save();
  eventBus.emit('show:updated', { showId: show.id, title: show.title });
  res.json({ show });
});
exports.remove = asyncHandler(async (req, res) => {
  const show = await Show.findByIdAndUpdate(req.params.id, { status: 'cancelled' }, { new: true });
  if (!show) return res.status(404).json({ message: 'Show not found.' });
  eventBus.emit('show:updated', { showId: show.id, status: 'cancelled' });
  res.json({ message: 'Show cancelled.', show });
});
function escapeRegex(s) { return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
