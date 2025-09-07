// src/components/Header.js
import { Link } from "react-router-dom";

function Header() {
  return (
    <header className="flex justify-between items-center bg-green-600 p-4 text-white">
      <h1 className="font-bold text-xl">Herbera Dashboard</h1>
      <nav className="space-x-4">
        <Link to="/dashboard" className="hover:underline">Add User</Link>
        <Link to="/todo" className="hover:underline">Todo List</Link>
        <Link to="/dashboard" className="hover:underline">Channels</Link>
      </nav>
    </header>
  );
}

export default Header;
