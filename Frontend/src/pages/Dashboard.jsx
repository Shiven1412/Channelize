// src/pages/Dashboard.js
import { useState, useEffect } from "react";
import axios from "axios";
import Header from "../components/Header";
import { Link, useNavigate } from "react-router-dom";
import { connectSocket } from "../socket";

function Dashboard() {
  const token = localStorage.getItem("token");
   const navigate = useNavigate();  // ⬅️ navigation hook


  // State for Add User
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("employee");
  const [userMsg, setUserMsg] = useState("");
  const [username, setUsername] = useState("");

  // State for Channels
  const [channelName, setChannelName] = useState("");
  const [pincode, setPincode] = useState("");
  const [department, setDepartment] = useState("");
  const [joinPincode, setJoinPincode] = useState("");
  const [channelMsg, setChannelMsg] = useState("");
  const [channels, setChannels] = useState([]);
  const [socket, setSocket] = useState(null); // ✅ FIX


    const handleLogout = () => {
    localStorage.removeItem("token");
    if (socket) {
      socket.disconnect();
    }
    navigate("/");
  };

  // Fetch user channels (needs backend route GET /api/channels)
  useEffect(() => {
    const fetchChannels = async () => {
      try {
        const res = await axios.get("http://localhost:5000/api/channels", {
          headers: { Authorization: `Bearer ${token}` }
        });
        setChannels(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchChannels();
  }, [token]);

  // Add User Handler
  const handleAddUser = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/users",
        { name, email, username, tempPassword: password, role },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setUserMsg(`✅ User ${res.data.user.name} added!`);
      setName(""); setEmail(""); setPassword(""); setRole("employee");
    } catch (err) {
      console.error(err);
      setUserMsg("❌ Failed to add user");
    }
  };

  // Create Channel
  const handleCreateChannel = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/channels",
        { name: channelName, pinCode: pincode, department },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setChannelMsg(`✅ Channel ${res.data.name} created!`);
      setChannelName(""); setPincode(""); setDepartment("");
      setChannels([...channels, res.data]);
    } catch (err) {
      console.error(err);
      setChannelMsg("❌ Failed to create channel");
    }
  };

  // Join Channel
  const handleJoinChannel = async () => {
    try {
      const res = await axios.post(
        "http://localhost:5000/api/channels/join",
        { pinCode: joinPincode },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setChannelMsg(`✅ Joined ${res.data.name}`);
      setJoinPincode("");
      setChannels([...channels, res.data]);
    } catch (err) {
      console.error(err);
      setChannelMsg("❌ Failed to join channel");
    }
  };

  useEffect(() => {
    if (token) {
      const newSocket = connectSocket(token);
      setSocket(newSocket);
    }
  }, [token]);

  return (
    <div>
      <Header />
      
      <div className="p-6 max-w-3xl mx-auto">
        <div className="flex justify-end mb-6">
          <button
            onClick={handleLogout}
            className="bg-red-600 text-white px-4 py-2 rounded"
          >
            Logout
          </button>
        </div>
        {/* Add User */}
        <h2 className="text-xl font-bold mb-2">Add User (Admin Only)</h2>
        <div className="grid gap-2 mb-6">
          <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Username" className="border p-2 rounded" />
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" className="border p-2 rounded" />
          <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className="border p-2 rounded" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="border p-2 rounded" />
          <select value={role} onChange={(e) => setRole(e.target.value)} className="border p-2 rounded">
            <option value="employee">Employee</option>
            <option value="admin">Admin</option>
          </select>
          <button onClick={handleAddUser} className="bg-green-600 text-white px-4 py-2 rounded">Add User</button>
          {userMsg && <p>{userMsg}</p>}
        </div>

        {/* Create Channel */}
        <h2 className="text-xl font-bold mb-2">Create Channel (Admin Only)</h2>
        <div className="grid gap-2 mb-6">
          <input value={channelName} onChange={(e) => setChannelName(e.target.value)} placeholder="Channel Name" className="border p-2 rounded"/>
          <input value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="Pincode" className="border p-2 rounded"/>
          <input value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Department" className="border p-2 rounded"/>
          <button onClick={handleCreateChannel} className="bg-blue-600 text-white px-4 py-2 rounded">Create Channel</button>
        </div>

        {/* Join Channel */}
        <h2 className="text-xl font-bold mb-2">Join Channel</h2>
        <div className="grid gap-2 mb-6">
          <input value={joinPincode} onChange={(e) => setJoinPincode(e.target.value)} placeholder="Pincode" className="border p-2 rounded"/>
          <button onClick={handleJoinChannel} className="bg-purple-600 text-white px-4 py-2 rounded">Join Channel</button>
        </div>

        {channelMsg && <p>{channelMsg}</p>}

        {/* My Channels */}
        <h2 className="text-xl font-bold mb-2">My Channels</h2>
        <ul className="space-y-2">
          {channels.map((ch) => (
            <li key={ch._id} className="border p-3 rounded flex justify-between">
              <span>{ch.name} ({ch.department})</span>
              <Link to={`/channel/${ch._id}`}>
                <button className="bg-gray-700 text-white px-3 py-1 rounded">
                  Go to Channel
                </button>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default Dashboard;
