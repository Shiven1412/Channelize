import express from "express";
import Channel from "../Models/Channel.js";
import Message from "../Models/Message.js";
import { requireAuth } from "../Middleware/auth.js";

const router = express.Router();

// ➤ Post new message
router.post("/", requireAuth, async (req, res) => {
  try {
    const { channelId, text } = req.body;
    if (!channelId || !text) {
      return res.status(400).json({ error: "Missing fields" });
    }

    const channel = await Channel.findById(channelId);
    if (!channel) return res.status(404).json({ error: "Channel not found" });

    if (!channel.members.includes(req.user.id)) {
      return res.status(403).json({ error: "Not a channel member" });
    }

    const isTask =
      text.toLowerCase().startsWith("task:") ||
      text.toLowerCase().startsWith("todo:");
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const urls = text.match(urlRegex);
    const isLink = urls && urls.length > 0;

    const message = await Message.create({
      channel: channelId,
      sender: req.user.id,
      text,
      isTask,
      isLink,
      linkUrl: isLink ? urls[0] : null,
    });

    const populated = await message.populate("sender", "name email role");
    res.json(populated);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});


// ➤ Get all messages in a channel
router.get('/:channelId', requireAuth, async (req, res) => {
  try {
    const { channelId } = req.params;

    const channel = await Channel.findById(channelId);
    if (!channel) return res.status(404).json({ error: 'Channel not found' });
    if (!channel.members.includes(req.user.id)) {
      return res.status(403).json({ error: 'Not a channel member' });
    }

    const messages = await Message.find({ channel: channelId })
      .populate('sender', 'name email role')
      .sort({ createdAt: 1 });

    const links = messages.filter((m) => m.isLink);
    const tasks = messages.filter((m) => m.isTask);

    res.json({ messages, links, tasks }); // ✅ matches frontend
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// ➤ Get only links
router.get("/:channelId/links", requireAuth, async (req, res) => {
  try {
    const { channelId } = req.params;
    const messages = await Message.find({ channel: channelId, isLink: true })
      .populate("sender", "name email role")
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

// ➤ Get only tasks
router.get("/:channelId/tasks", requireAuth, async (req, res) => {
  try {
    const { channelId } = req.params;
    const messages = await Message.find({ channel: channelId, isTask: true })
      .populate("sender", "name email role")
      .sort({ createdAt: -1 });

    res.json(messages);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

export default router;