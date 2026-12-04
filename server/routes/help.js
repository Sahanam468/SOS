const router = require('express').Router();
const HelpRequest = require('../models/HelpRequest');
const { protect, allowRoles } = require('../middleware/auth');

// Tell every connected screen that something changed (they refetch)
const ping = (req) => req.app.get('io')?.emit('help:changed');

router.post('/request', protect, allowRoles('user', 'volunteer'), async (req, res) => {
  try {
    const { emergencyType, description, location } = req.body;
    const help = await HelpRequest.create({
      user: req.user.id, emergencyType, description, location,
    });
    ping(req);
    res.status(201).json(help);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.get('/requests', protect, async (req, res) => {
  try {
    const wantsMine = req.user.role === 'user' || req.query.mine === 'true';
    const filter = wantsMine
      ? { user: req.user.id }
      : { $or: [
          { status: 'pending', declinedBy: { $ne: req.user.id }, user: { $ne: req.user.id } },
          { volunteer: req.user.id },
        ] };
    const list = await HelpRequest.find(filter)
      .populate('user', 'name phone')
      .populate('volunteer', 'name phone')
      .sort({ createdAt: -1 });
    res.json(list);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// Patient details: only the volunteer who accepted the request can see them
router.get('/:id/patient', protect, allowRoles('volunteer'), async (req, res) => {
  try {
    const help = await HelpRequest.findById(req.params.id).populate(
      'user', 'name phone gender dob bloodGroup medicalConditions emergencyContact'
    );
    if (!help) return res.status(404).json({ message: 'Request not found' });
    if (String(help.volunteer) !== req.user.id)
      return res.status(403).json({ message: 'Accept the request to see patient details' });
    res.json({ patient: help.user, emergencyType: help.emergencyType, description: help.description });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.patch('/update/:id', protect, async (req, res) => {
  try {
    const { action, status } = req.body;
    const help = await HelpRequest.findById(req.params.id);
    if (!help) return res.status(404).json({ message: 'Request not found' });

    const isOwner = String(help.user) === req.user.id;

    if (status === 'cancelled' && isOwner) {
      help.status = 'cancelled';
    } else if (req.user.role === 'volunteer') {
      if (isOwner)
        return res.status(403).json({ message: 'You cannot respond to your own request' });

      if (action === 'accept') {
        if (help.status !== 'pending')
          return res.status(400).json({ message: 'Already taken by another volunteer' });
        help.volunteer = req.user.id;
        help.status = 'accepted';
      } else if (action === 'decline') {
        help.declinedBy.push(req.user.id);
      } else if (status && String(help.volunteer) === req.user.id) {
        help.status = status;
      }
    } else {
      return res.status(403).json({ message: 'Not allowed' });
    }

    await help.save();
    ping(req);
    res.json(help);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

router.delete('/:id', protect, allowRoles('user', 'volunteer'), async (req, res) => {
  try {
    await HelpRequest.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    ping(req);
    res.json({ message: 'Deleted' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

module.exports = router;