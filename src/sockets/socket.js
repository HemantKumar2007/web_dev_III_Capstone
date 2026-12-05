const jwt = require('jsonwebtoken');
const User = require('../models/User');
const eventBus = require('../events/eventBus');

function configureSocket(io) {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(); // Public show updates are allowed; private rooms require auth.
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.id);
      if (!user) return next(new Error('Unauthorized'));
      socket.user = { id: user.id, role: user.role, name: user.name };
      next();
    } catch { next(new Error('Invalid socket token')); }
  });
  io.on('connection', socket => {
    socket.emit('connection:ready', { connected: true, user: socket.user || null });
    if (socket.user) socket.join(`user:${socket.user.id}`);
    socket.on('chat:join', ({ showId } = {}) => {
      if (showId && socket.user) socket.join(`show:${showId}`);
    });
    socket.on('chat:message', ({ showId, message } = {}) => {
      if (!socket.user || !showId || typeof message !== 'string' || !message.trim()) return;
      const payload = { showId, message: message.trim().slice(0, 500), user: socket.user.name, userId: socket.user.id, at: new Date().toISOString() };
      io.to(`show:${showId}`).emit('chat:message', payload);
    });
  });
  eventBus.on('booking:created', data => io.to(`show:${data.showId}`).emit('show:seats-updated', data));
  eventBus.on('booking:cancelled', data => io.to(`show:${data.showId}`).emit('show:seats-updated', data));
  eventBus.on('show:updated', data => io.emit('show:updated', data));
}
module.exports = configureSocket;
