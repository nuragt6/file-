const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

let onlineUsers = 0;

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

io.on('connection', (socket) => {
    onlineUsers++;
    io.emit('online-count', onlineUsers); 

    socket.on('join-room', (roomCode) => {
        socket.join(roomCode);
        socket.to(roomCode).emit('peer-joined');
    });

    socket.on('signal', (data) => {
        socket.to(data.room).emit('signal', data.signal);
    });

    socket.on('disconnect', () => {
        onlineUsers--;
        io.emit('online-count', onlineUsers);
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Apna Tools P2P Server running on http://localhost:${PORT}`);
});
