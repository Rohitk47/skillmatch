/**
 * Socket.io handlers for real-time notifications
 */
const initSocketHandlers = (io) => {
  const onlineUsers = new Map();

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // User joins their personal room
    socket.on('join', (userId) => {
      socket.join(`user:${userId}`);
      onlineUsers.set(userId, socket.id);
      console.log(`👤 User ${userId} joined`);
    });

    // Typing indicator for chat
    socket.on('typing', (data) => {
      socket.broadcast.emit('user-typing', data);
    });

    socket.on('disconnect', () => {
      onlineUsers.forEach((sid, uid) => {
        if (sid === socket.id) onlineUsers.delete(uid);
      });
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });
};

module.exports = { initSocketHandlers };
