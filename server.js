import express from 'express';
import  { Server } from 'socket.io';
import http from 'http';
import cors from 'cors'
const app = express();

app.use(cors({
    origin : 'http://localhost:5173',
    credentials:true
}));
app.use(express.json());
app.use(express.urlencoded({extended:true}));


import cookieParser from 'cookie-parser';
app.use(cookieParser());

const server = http.createServer(app);
const io = new Server(server, {
    cors : {
        origin : 'http://localhost:5173'
    }
});

let userMap = new Map();

io.on('connection', (socket) => {
    socket.on("msg", (msg) => {
        console.log(msg)
        io.emit('msg',msg)
    })
    socket.on("register", (id) => {
        userMap.set(id, socket.id);
        console.log(userMap)
         io.emit('usersid', Object.fromEntries(userMap));
    })
    socket.on('disconnect', () => {
    for (const [userId, id] of userMap.entries()) {
      if (id === socket.id) {
        userMap.delete(userId);
        break;
      }
    }

    // Update clients on user disconnect
    io.emit('usersid', Object.fromEntries(userMap));
  });
})

import {
  userSign,
  userLogin,
  test,
  getUser,
  getUsers,
  upload,
  getFile,
  updateUserName
} from './routes/userRout.js';

import {
  verifyToken
} from './userToken/token.js'

app.get('/', (req, res) => {
  res.send("hello")
})

app.post('/sign', userSign);
app.post('/login', userLogin);
app.post('/auth0Token', verifyToken,test)
app.get('/user',verifyToken, getUser);
app.get('/users',verifyToken, getUsers);
app.post('/profile',verifyToken, upload.single('file'), getFile);
app.post('/update', verifyToken, updateUserName)

server.listen(8000);