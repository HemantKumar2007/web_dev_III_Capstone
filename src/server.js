require('dotenv').config();
const http = require('http');
const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const passport = require('passport');
const GitHubStrategy = require('passport-github2').Strategy;
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const User = require('./models/User');
const authRoutes = require('./routes/authRoutes');
const showRoutes = require('./routes/showRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const configureSocket = require('./sockets/socket');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: process.env.CLIENT_URL || 'http://localhost:5000', methods: ['GET','POST'] } });
configureSocket(io);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5000' }));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 250, standardHeaders: 'draft-7', legacyHeaders: false }));
app.use(passport.initialize());
if (process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET) {
  passport.use(new GitHubStrategy({ clientID: process.env.GITHUB_CLIENT_ID, clientSecret: process.env.GITHUB_CLIENT_SECRET, callbackURL: process.env.GITHUB_CALLBACK_URL || 'http://localhost:5000/api/auth/github/callback' }, async (accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails?.[0]?.value?.toLowerCase();
      if (!email) return done(new Error('GitHub account must expose a verified email address.'));
      let user = await User.findOne({ $or: [{ githubId: profile.id }, { email }] });
      if (!user) user = await User.create({ name: profile.displayName || profile.username, email, githubId: profile.id, avatar: profile.photos?.[0]?.value });
      else { user.githubId = profile.id; user.avatar = profile.photos?.[0]?.value || user.avatar; await user.save(); }
      done(null, user);
    } catch (err) { done(err); }
  }));
}
app.use('/api/auth', authRoutes);
app.use('/api/shows', showRoutes);
app.use('/api/bookings', bookingRoutes);
app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'Book My Show Capstone API', timestamp: new Date().toISOString() }));
app.use(express.static(path.join(__dirname, '..', 'public')));
app.get('*', (req, res) => res.sendFile(path.join(__dirname, '..', 'public', 'index.html')));
app.use((err, req, res, next) => { console.error(err); res.status(err.status || 500).json({ message: err.message || 'Internal server error.' }); });
const PORT = process.env.PORT || 5000;
connectDB().then(() => server.listen(PORT, () => console.log(`Book My Show running at http://localhost:${PORT}`))).catch(err => { console.error('Startup failed:', err.message); process.exit(1); });
module.exports = { app, server, io };
