const router = require('express').Router();
const User = require('../models/User');
const { auth } = require('../middleware/auth');
router.get('/me', auth, (req, res) => res.json({ user: req.user }));
router.put('/me', auth, async (req, res) => {
  const allowed = ['name','headline','location','skills'];
  const updates = {};
  allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
  const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true }).select('-passwordHash');
  res.json({ user });
});
module.exports = router;