require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../src/models/User');
const Show = require('../src/models/Show');
(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bookmyshow_capstone');
    const email = 'admin@showtime.demo';
    let admin = await User.findOne({ email });
    if (!admin) admin = await User.create({ name: 'Demo Admin', email, password: await bcrypt.hash('Admin@12345', 12), role: 'admin' });
    const base = Date.now();
    const examples = [
      { title: 'Starlight: The Live Experience', description: 'An unforgettable evening of live music, immersive lights and powerful performances.', category: 'Concert', venue: 'Open Air Arena', city: 'New Delhi', date: new Date(base + 7*86400000), price: 899, totalSeats: 180, availableSeats: 180, image: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=1000' },
      { title: 'The Last Orbit', description: 'A thrilling science-fiction movie experience on the big screen.', category: 'Movie', venue: 'PVR Select Citywalk', city: 'New Delhi', date: new Date(base + 2*86400000), price: 350, totalSeats: 90, availableSeats: 90, image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1000' },
      { title: 'Champions League Night', description: 'Watch the biggest football action with fellow fans on a giant screen.', category: 'Sports', venue: 'Fan Park Stadium', city: 'Gurugram', date: new Date(base + 10*86400000), price: 499, totalSeats: 250, availableSeats: 250, image: 'https://images.unsplash.com/photo-1522778119026-d647f0596c20?w=1000' },
      { title: 'The Comedy Room', description: 'A live stand-up night featuring fresh voices and sharp observations.', category: 'Theatre', venue: 'Studio Stage', city: 'Chandigarh', date: new Date(base + 5*86400000), price: 599, totalSeats: 70, availableSeats: 70, image: 'https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=1000' },
      { title: 'Build Your First App', description: 'A hands-on beginner-friendly workshop to plan and build a web app.', category: 'Workshop', venue: 'Innovation Hub', city: 'Ambala', date: new Date(base + 14*86400000), price: 299, totalSeats: 40, availableSeats: 40, image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=1000' }
    ];
    for (const item of examples) await Show.updateOne({ title: item.title, city: item.city }, { $setOnInsert: item }, { upsert: true });
    console.log('Seed complete. Admin: admin@showtime.demo / Admin@12345');
  } catch (err) { console.error(err); process.exitCode = 1; }
  finally { await mongoose.disconnect(); }
})();
