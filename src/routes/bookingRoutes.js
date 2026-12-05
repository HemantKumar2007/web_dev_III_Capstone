const router = require('express').Router();
const c = require('../controllers/bookingController');
const { protect, adminOnly } = require('../middleware/auth');
router.use(protect);
router.post('/:showId', c.create);
router.get('/mine', c.mine);
router.patch('/:id/cancel', c.cancel);
router.get('/admin/all', adminOnly, c.adminList);
module.exports = router;
