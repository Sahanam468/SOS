const router = require('express').Router();
const Feedback = require('../models/Feedback');
const { protect } = require('../middleware/auth');

router.post('/', protect, async (req, res) => {
  try {
    const { rating, note } = req.body;
    const f = await Feedback.create({ user: req.user.id, rating, note });
    res.status(201).json(f);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;