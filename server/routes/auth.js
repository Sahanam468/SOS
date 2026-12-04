const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const sign = (u) =>
  jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

const PROFILE_FIELDS = [
  'phone', 'gender', 'dob', 'address', 'bloodGroup', 'emergencyContact',
  'medicalConditions', 'languages', 'transport', 'medicalTraining',
];
const pick = (body) =>
  Object.fromEntries(PROFILE_FIELDS.filter((k) => body[k] !== undefined).map((k) => [k, body[k]]));

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (await User.findOne({ email }))
      return res.status(400).json({ message: 'Email already registered' });

    const user = await User.create({
      name, email, role,
      ...pick(req.body),
      password: await bcrypt.hash(password, 10),
    });
    res.status(201).json({
      token: sign(user),
      user: { id: user._id, name: user.name, role: user.role },
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(400).json({ message: 'Invalid credentials' });

    if (role === 'volunteer' && user.role !== 'volunteer')
      return res.status(403).json({ message: 'This account is not registered as a volunteer' });

    res.json({
      token: sign(user),
      user: { id: user._id, name: user.name, role: user.role },
    });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/me', protect, async (req, res) => {
  try {
    res.json(await User.findById(req.user.id).select('-password'));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.put('/me', protect, async (req, res) => {
  try {
    const u = await User.findByIdAndUpdate(req.user.id, pick(req.body), { new: true }).select('-password');
    res.json(u);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.patch('/password', protect, async (req, res) => {
  try {
    const { current, next } = req.body;
    if (!next || next.length < 6)
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    const u = await User.findById(req.user.id);
    if (!(await bcrypt.compare(current || '', u.password)))
      return res.status(400).json({ message: 'Current password is wrong' });
    u.password = await bcrypt.hash(next, 10);
    await u.save();
    res.json({ message: 'Password changed' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.patch('/availability', protect, async (req, res) => {
  try {
    if (req.user.role !== 'volunteer')
      return res.status(403).json({ message: 'Volunteers only' });
    const u = await User.findByIdAndUpdate(
      req.user.id, { available: !!req.body.available }, { new: true }
    );
    res.json({ available: u.available });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;