// models/Channel.js
import mongoose from "mongoose";

const ChannelSchema = new mongoose.Schema({
  channelName: { type: String, required: true, unique: true },
  pinCode: { type: String, required: true },
  department: { type: String },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
}, { timestamps: true });

export default mongoose.model("Channel", ChannelSchema);
