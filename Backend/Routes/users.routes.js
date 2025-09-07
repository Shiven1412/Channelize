import express from "express";
import User from "../Models/User.js";
import { hashPassword, verifyPassword } from "../Utils/crypto.js";
import { generateToken } from "../Utils/jwt.js";
import { requireAuth } from "../Middleware/auth.js";
import { requireAdmin } from "../Middleware/isAdmin.js";

const router = express.Router();

router.post('/', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { email, username, name, tempPassword, role } = req.body;
    if (!email || !username || !name || !tempPassword) return res.status(400).json({ error: 'Missing fields' });

    const exists = await User.findOne({ $or: [{ email }, { username }] });
    if (exists) return res.status(409).json({ error: 'User exists' });

    const passwordHash = await hashPassword(tempPassword);
    const user = await User.create({ email, username, name, passwordHash, role: role === 'admin' ? 'admin' : 'employee' });

    return res.status(201).json({ id: user._id });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Server error' });
  }
});

router.get('/', requireAuth, requireAdmin, async (req, res) => {
  const users = await User.find({}, 'email name role');
  res.json(users);
});

export default router;
