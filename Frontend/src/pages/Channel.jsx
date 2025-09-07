// src/pages/Channel.js
import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getSocket } from "../socket";
import axios from "axios";

function Channel() {
  const { id: channelId } = useParams();
  const token = localStorage.getItem("token");

  const [messages, setMessages] = useState([]);
  const [activeTab, setActiveTab] = useState("messages");
  const [input, setInput] = useState("");

  useEffect(() => {
    const socket = getSocket();

    if (socket) {
      // Join channel
      socket.emit("joinChannel", channelId);

      // Listen for new messages
      socket.on("newMessage", (msg) => {
        setMessages(prev => [...prev, msg]);
      });
    }

    // Load history
    const loadMessages = async () => {
      const res = await axios.get(
        `http://localhost:5000/api/messages/${channelId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessages(res.data);
    };
    loadMessages();

    return () => {
      if (socket) socket.off("newMessage");
    };
  }, [channelId, token]);

  const sendMessage = () => {
    const socket = getSocket();
    if (socket && input.trim()) {
      socket.emit("sendMessage", { channelId, text: input });
      setInput("");
    }
  };

  // Filtered views
  const filteredMessages =
    activeTab === "messages"
      ? messages
      : activeTab === "links"
      ? messages.filter(m => m.isLink)
      : messages.filter(m => m.isTask);

  return (
    <div className="flex flex-col h-screen">
      {/* Tabs */}
      <div className="flex bg-gray-200 p-2 space-x-4">
        <button
          className={activeTab === "messages" ? "font-bold" : ""}
          onClick={() => setActiveTab("messages")}
        >
          Messages
        </button>
        <button
          className={activeTab === "links" ? "font-bold" : ""}
          onClick={() => setActiveTab("links")}
        >
          Links
        </button>
        <button
          className={activeTab === "tasks" ? "font-bold" : ""}
          onClick={() => setActiveTab("tasks")}
        >
          Tasks
        </button>
      </div>

      {/* Messages List */}
      <div className="flex-1 overflow-y-auto p-4 bg-white">
        {filteredMessages.map(m => (
          <div key={m._id} className="mb-2">
            <b>{m.sender?.name}:</b> {m.text}
            {m.isLink && (
              <a
                href={m.linkUrl}
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 ml-2"
              >
                🔗
              </a>
            )}
            {m.isTask && <span className="ml-2 text-green-600">✅ Task</span>}
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="p-2 border-t flex">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type message..."
          className="flex-1 border p-2 rounded"
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
        />
        <button
          onClick={sendMessage}
          className="bg-green-600 text-white px-4 py-2 rounded ml-2"
        >
          Send
        </button>
      </div>
    </div>
  );
}

export default Channel;
