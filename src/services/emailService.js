const nodemailer = require('nodemailer');

async function sendBookingConfirmation({ user, booking, show }) {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    console.log(`[Email demo] Booking ${booking.bookingCode} confirmation for ${user.email}; configure SMTP in .env to send real email.`);
    return { sent: false, reason: 'SMTP not configured' };
  }
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: Number(process.env.EMAIL_PORT || 587),
    secure: process.env.EMAIL_SECURE === 'true',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
  });
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
    to: user.email,
    subject: `Booking confirmed: ${show.title}`,
    html: `<h2>Your booking is confirmed!</h2><p>Hello ${escapeHtml(user.name)},</p><p><b>${escapeHtml(show.title)}</b></p><p>${escapeHtml(show.venue)}, ${escapeHtml(show.city)}</p><p>Tickets: ${booking.quantity} | Total: ₹${booking.totalAmount}</p><p>Booking code: <b>${booking.bookingCode}</b></p>`
  });
  return { sent: true };
}
function escapeHtml(value = '') { return String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
module.exports = { sendBookingConfirmation };
