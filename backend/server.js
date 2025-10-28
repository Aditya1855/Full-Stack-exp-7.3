const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const cors = require('cors');

const app = express();
app.use(cors()); // Use cors middleware

// Socket.io must be attached to an http.Server, not just the Express app
const server = http.createServer(app);

// Configure Socket.io to work with our server and allow the React app (origin)
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000", // Your React app's URL
    methods: ["GET", "POST"]
  }
});

const PORT = 4000; // We'll run the backend on port 4000

// --- Socket.io Logic ---

// This runs for every client that connects
io.on('connection', (socket) => {
  console.log(`A user connected: ${socket.id}`);

  // Listen for a 'chat message' event from a client
  socket.on('chat message', (msg) => {
    // 'msg' is the object { user, message } sent from React
    console.log(`Message from ${msg.user}: ${msg.message}`);
    
    // Broadcast the received message to EVERYONE connected to the server
    io.emit('chat message', msg);
  });

  // This runs when a client disconnects
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`);
  });
});
// --- End Socket.io Logic ---


app.get('/', (req, res) => {
  res.send('Socket.io server is running');
});

server.listen(PORT, () => {
  console.log(`Backend server listening on http://localhost:${PORT}`);
});