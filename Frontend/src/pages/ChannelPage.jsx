// src/pages/ChannelPage.js
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import io from "socket.io-client";
import axios from "axios";

const socket = io("http://localhost:5000"); // backend socket server

function ChannelPage() {
  const { id } = useParams(); // channelId from URL
  const token = localStorage.getItem("token");

  const [messages, setMessages] = useState([]);
  const [links, setLinks] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [tab, setTab] = useState("chat");

  // Join channel + fetch history
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await axios.get(`http://localhost:5000/api/messages/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMessages(res.data.messages);
        setLinks(res.data.links);
        setTasks(res.data.tasks);
      } catch (err) {
        console.error(err);
      }
    };

    fetchData();
    socket.emit("joinChannel", { channelId: id, userId: "me" });

    socket.on("receiveMessage", (msg) => {
      setMessages((prev) => [...prev, msg]);

      // Auto update links
      if (msg.text.match(/https?:\/\/\S+/)) {
        setLinks((prev) => [...prev, { url: msg.text, sender: msg.sender }]);
      }

      // Auto update tasks
      if (msg.text.toLowerCase().includes("task:")) {
        setTasks((prev) => [...prev, { task: msg.text, sender: msg.sender }]);
      }
    });

    return () => {
      socket.emit("leaveChannel", { channelId: id, userId: "me" });
      socket.off("receiveMessage");
    };
  }, [id, token]);

  // Send Message
  const sendMessage = () => {
    console.log ("Sending message:", newMessage);
    if (!newMessage.trim()) return;
    const msg = {
      channelId: id,
      text: newMessage,
      sender: "me",
    };
    socket.emit("sendMessage", msg);
    setMessages((prev) => [...prev, msg]);
    setNewMessage("");
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Tabs */}
      <div className="flex space-x-4 mb-4">
        <button
          onClick={() => setTab("chat")}
          className={`px-4 py-2 rounded ${tab === "chat" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Chat
        </button>
        <button
          onClick={() => setTab("links")}
          className={`px-4 py-2 rounded ${tab === "links" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Links
        </button>
        <button
          onClick={() => setTab("tasks")}
          className={`px-4 py-2 rounded ${tab === "tasks" ? "bg-blue-600 text-white" : "bg-gray-200"}`}
        >
          Tasks
        </button>
      </div>

      {/* Chat Tab */}
      {tab === "chat" && (
        <div>
          <div className="border p-4 h-80 overflow-y-auto mb-4">
            {messages.map((m, idx) => (
              <p key={idx} className="mb-2">
                <span className="font-bold">{m.sender}:</span> {m.text}
              </p>
            ))}
          </div>
          <div className="flex space-x-2">
            <input
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="border flex-1 p-2 rounded"
            />
            <button
              onClick={sendMessage}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              Send
            </button>
          </div>
        </div>
      )}

      {/* Links Tab */}
      {tab === "links" && (
        <div className="border p-4 h-80 overflow-y-auto">
          {links.map((l, idx) => (
            <p key={idx} className="mb-2">
              🔗 <a href={l.url} target="_blank" rel="noreferrer" className="text-blue-600 underline">{l.url}</a> 
              <span className="ml-2 text-gray-600">({l.sender})</span>
            </p>
          ))}
        </div>
      )}

      {/* Tasks Tab */}
      {tab === "tasks" && (
        <div className="border p-4 h-80 overflow-y-auto">
          {tasks.map((t, idx) => (
            <p key={idx} className="mb-2">
              ✅ {t.task} <span className="ml-2 text-gray-600">({t.sender})</span>
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

export default ChannelPage;
