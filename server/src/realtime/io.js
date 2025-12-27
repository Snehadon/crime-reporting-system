export const authSocketMiddleware = (io) => {
  io.on('connection', (socket) => {
    // optional: join rooms by role or user id
    socket.on('join', (room) => socket.join(room));
    socket.on('disconnect', () => {});
  });
};

export const ioEmit = (app, channel, payload) => {
  const io = app.get('io');
  io.emit(channel, payload);
};
