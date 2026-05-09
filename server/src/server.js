const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const httpServer = http.createServer(app);
const port = 3000;

const connectDB = require('./config/connectDB');
const routes = require('./routes/index.routes');
const registerChatSocket = require('./socket/chat.socket');

const cookieParser = require('cookie-parser');
const cors = require('cors');
const path = require('path');
connectDB();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use(cors({ origin: process.env.URL_CLIENT, credentials: true }));

app.use(express.static(path.join(__dirname, '../src')));

routes(app);

app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    res.status(statusCode).json({
        success: false,
        message: err.message || 'Lỗi server',
    });
});

const startBookingCronJobs = require('./utils/bookingCron');

// Socket.io
const io = new Server(httpServer, {
    cors: {
        origin: process.env.URL_CLIENT,
        credentials: true,
    },
});
registerChatSocket(io);

httpServer.listen(port, () => {
    console.log(`Server listening on port ${port}`);
    startBookingCronJobs();
});
