import express from 'express';
import Channel from '../Models/Channel.js';
import { requireAuth } from '../Middleware/auth.js';
import { requireAdmin } from '../Middleware/isAdmin.js';
const router = express.Router();

router.post('/', requireAuth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Only admin can create channels' });
    }

    const { name, pinCode, department } = req.body;
    if (!name || !pinCode || !department) {
      return res.status(400).json({ error: 'Missing fields' });
    }

    const channel = await Channel.create({
      name,
      pinCode,
      department,
      members: [req.user.id] // admin auto-added
    });

    res.json(channel);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// ➤ Join Channel (any user with pinCode)
router.post('/join', requireAuth, async (req, res) => {
  try {
    const { pinCode } = req.body;
    const channel = await Channel.findOne({ pinCode });
    if (!channel) return res.status(404).json({ error: 'Channel not found' });

    if (!channel.members.includes(req.user.id)) {
      channel.members.push(req.user.id);
      await channel.save();
    }

    res.json(channel);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// ➤ Get Channel Info + Members
router.get('/:id', requireAuth, async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id).populate('members', 'name email role');
    if (!channel) return res.status(404).json({ error: 'Channel not found' });

    res.json(channel);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

router.get('/', requireAuth, async (req, res) => {
  try {
    const channels = await Channel.find({ members: req.user.id });
    res.json(channels);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

export default router;