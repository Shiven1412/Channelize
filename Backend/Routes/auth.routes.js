import express from "express";
import User from "../Models/User.js";
import { hashPassword, verifyPassword } from "../Utils/crypto.js";
import { generateToken } from "../Utils/jwt.js";
import { requireAuth} from "../Middleware/auth.js";

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body; // identifier can be email or username
    if (!identifier || !password) return res.status(400).json({ error: 'Missing fields' });

    const user = await User.findOne({ $or: [{ email: identifier }, { username: identifier }] });

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    console.log("Password from request:", password);
    console.log("Hashed password from database:", user.passwordHash);

    if (await verifyPassword(password, user.passwordHash)) {
      const token = await generateToken({ id: user._id, role: user.role, name: user.name });
      console.log("Generated token:", token);
      return res.json({ token, user: { id: user._id, name: user.name, role: user.role, email: user.email, username: user.username } });
    } else {
      return res.status(401).json({ message: "Invalid credentials" });
    }
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Server error' });
  }
});

export default router;

