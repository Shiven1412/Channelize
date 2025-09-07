// src/models/Message.js
import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  channel: { type: mongoose.Schema.Types.ObjectId, ref: 'Channel', required: true },
  sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  text: { type: String, required: true },
  isTask: { type: Boolean, default: false },
  isLink: { type: Boolean, default: false },   // NEW ✅
  linkUrl: { type: String }                    // optional, if detected
}, { timestamps: true });

export default mongoose.model('Message', messageSchema);
