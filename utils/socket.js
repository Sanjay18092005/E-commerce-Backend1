const { Server } = require("socket.io");

let io;

const initSocket = (server) => {
  const { Server } = require("socket.io");
  io = new Server(server, {
    cors: {
      origin: "http://localhost:5173",
      credentials: true,
    },
  });

  io.on("connection", (socket) => {
  console.log("Client Connected:", socket.id);
  socket.on("joinAdminRoom", () => {
    console.log("admin joined rrom");
    socket.join("support-admins");
});

  socket.on("joinRoom", (ticketId) => {
  socket.join(ticketId);
});

  socket.on("disconnect", () => {
    console.log("Disconnected:", socket.id);
  });
});
};

const sendSocket = (message, value) => {
  if (!io) throw new Error("Socket.io not initialized");
  io.emit(message, value);
};
const sendToUser = (userId, message, value) => {
   console.log("ROOM:", userId);
  console.log("EVENT:", message);
  console.log("DATA:", value);
  

  console.log("sending to user:",userId)
  if (io) {
    io.to(userId).emit(message, value);
  }
};

module.exports = {initSocket,sendSocket,sendToUser};