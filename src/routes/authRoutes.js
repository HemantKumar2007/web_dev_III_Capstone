const router = require('express').Router();
const passport = require('passport');
const controller = require('../controllers/authController');
const { protect } = require('../middleware/auth');
router.post('/register', controller.register);
router.post('/login', controller.login);
router.get('/me', protect, controller.me);
router.get('/github', (req, res, next) => {
  if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET) return res.status(503).json({ message: 'GitHub OAuth is not configured. Add GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET to .env.' });
  passport.authenticate('github', { scope: ['user:email'], session: false })(req, res, next);
});
router.get('/github/callback', (req, res, next) => {
  if (!process.env.GITHUB_CLIENT_ID || !process.env.GITHUB_CLIENT_SECRET) return res.redirect('/?oauth=not-configured');
  passport.authenticate('github', { failureRedirect: '/?oauth=failed', session: false })(req, res, next);
}, controller.githubSuccess);
module.exports = router;
