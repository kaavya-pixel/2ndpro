const express = require('express');
const http = require('http');
const cors = require('cors');
const bodyParser = require('express').json;
const { Server } = require('socket.io');

const authRoutes = require('./routes/auth');
const tasksRoutesFactory = require('./routes/tasks');
const authMiddleware = require('./middleware/auth');

const app = express();
app.use(cors());
app.use(bodyParser());

app.use('/api/auth', authRoutes);

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  socket.on('disconnect', () => console.log('socket disconnected', socket.id));
});

// Tasks endpoints require auth and receive io instance
app.use('/api/tasks', authMiddleware, tasksRoutesFactory(io));

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Server listening on ${PORT}`));
