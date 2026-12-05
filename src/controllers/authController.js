const bcrypt = require('bcryptjs');
const User = require('../models/User');
const { signToken } = require('../utils/token');
const asyncHandler = require('../utils/asyncHandler');

exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password are required.' });
  if (password.length < 8) return res.status(400).json({ message: 'Password must contain at least 8 characters.' });
  if (await User.exists({ email: email.toLowerCase() })) return res.status(409).json({ message: 'Email is already registered.' });
  const hash = await bcrypt.hash(password, 12);
  const user = await User.create({ name, email, password: hash });
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
  if (!user || !user.password || !(await bcrypt.compare(password || '', user.password))) return res.status(401).json({ message: 'Invalid email or password.' });
  res.json({ token: signToken(user), user: publicUser(user) });
});
exports.me = asyncHandler(async (req, res) => res.json({ user: publicUser(req.user) }));
exports.githubSuccess = (req, res) => {
  const token = signToken(req.user);
  res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5000'}/?token=${encodeURIComponent(token)}`);
};
function publicUser(user) { return { id: user.id, name: user.name, email: user.email, role: user.role, avatar: user.avatar || '' }; }
