// src/App.js
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Channel from "./pages/Channel";
// import Todo from "./pages/ToDo";
import ChannelPage from "./pages/ChannelPage";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/channel/:id" element={<Channel />} />
        <Route path="/channel/:id" element={<ChannelPage />} />
        {/* <Route path="/todo" element={<Todo />} /> */}
      </Routes>
    </Router>
  );
}

export default App;
