// src/socket.js
import { io } from "socket.io-client";

let socket;

export const connectSocket = (token) => {
  console.log("Token being sent with socket:", token); // Add this line
  if (token && !socket) { // Add this check
    socket = io("http://localhost:5000", {
      auth: { token },
      transports: ["websocket"],
    });

    socket.on("connect", () => {
      console.log("✅ Socket connected:", socket.id);
    });

    socket.on("disconnect", () => {
      console.log("❌ Socket disconnected");
    });
  }
  return socket;
};

export const getSocket = () => socket;
