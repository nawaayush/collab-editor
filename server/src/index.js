import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import { v4 as uuidv4 } from 'uuid'

const app = express()
const httpServer = createServer(app)

const io = new Server(httpServer, {
  cors: {
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    methods: ['GET', 'POST'],
    credentials: true,
  },
  transports: ['websocket', 'polling'],
})

app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
}))
app.use(express.json())

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: Date.now() })
})

// In-memory room storage
const rooms = new Map()

// Room structure:
// {
//   id: string,
//   code: string,
//   language: string,
//   users: Map<socketId, { id, username, socketId, isOwner }>,
//   ownerId: string,
//   createdAt: number,
// }

function getRoom(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      id: roomId,
      code: '',
      language: 'javascript',
      users: new Map(),
      ownerId: null,
      createdAt: Date.now(),
    })
  }
  return rooms.get(roomId)
}

function cleanupEmptyRooms() {
  for (const [roomId, room] of rooms.entries()) {
    if (room.users.size === 0) {
      rooms.delete(roomId)
    }
  }
}

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`)

  socket.on('join-room', ({ roomId, username }) => {
    const room = getRoom(roomId)

    // Assign owner if first user
    const isOwner = room.users.size === 0
    if (isOwner) {
      room.ownerId = socket.id
    }

    // Create user object
    const user = {
      id: socket.id,
      username: username || `User-${socket.id.slice(0, 4)}`,
      socketId: socket.id,
      isOwner,
    }

    // Add user to room
    room.users.set(socket.id, user)

    // Join socket room
    socket.join(roomId)

    // Prepare users list for all clients
    const usersList = Array.from(room.users.values()).map(u => ({
      id: u.id,
      username: u.username,
      isOwner: u.isOwner,
    }))

    // Send current room state to the joining user
    socket.emit('user-joined', {
      users: usersList,
      userId: socket.id,
      isOwner,
      code: room.code,
      language: room.language,
    })

    // Notify others in the room
    socket.to(roomId).emit('user-joined', {
      users: usersList,
      userId: socket.id,
      isOwner: false,
      code: room.code,
      language: room.language,
    })

    console.log(`${user.username} joined room ${roomId} (${room.users.size} users)`)
  })

  socket.on('code-change', ({ roomId, code, userId }) => {
    const room = rooms.get(roomId)
    if (!room) return

    // Update room code
    room.code = code

    // Broadcast to others in the room (not sender)
    socket.to(roomId).emit('code-update', {
      code,
      userId,
    })
  })

  socket.on('sync-code', ({ roomId }) => {
    const room = rooms.get(roomId)
    if (!room) return

    socket.emit('sync-code', {
      code: room.code,
      language: room.language,
    })
  })

  socket.on('language-change', ({ roomId, language, userId }) => {
    const room = rooms.get(roomId)
    if (!room) return

    room.language = language

    // Broadcast to others
    socket.to(roomId).emit('language-change', {
      language,
      userId,
    })
  })

  socket.on('chat-message', ({ roomId, message }) => {
    const room = rooms.get(roomId)
    if (!room) return

    // Broadcast to everyone in room including sender
    io.to(roomId).emit('chat-message', message)
  })

  socket.on('leave-room', ({ roomId }) => {
    handleLeaveRoom(socket, roomId)
  })

  socket.on('disconnect', () => {
    console.log(`User disconnected: ${socket.id}`)
    // Find and clean up rooms this user was in
    for (const [roomId, room] of rooms.entries()) {
      if (room.users.has(socket.id)) {
        handleLeaveRoom(socket, roomId)
        break
      }
    }
  })

  function handleLeaveRoom(socket, roomId) {
    const room = rooms.get(roomId)
    if (!room) return

    const user = room.users.get(socket.id)
    if (!user) return

    const username = user.username
    const wasOwner = user.isOwner

    // Remove user from room
    room.users.delete(socket.id)
    socket.leave(roomId)

    // If owner left, assign new owner
    if (wasOwner && room.users.size > 0) {
      const newOwner = room.users.values().next().value
      newOwner.isOwner = true
      room.ownerId = newOwner.id

      // Notify new owner
      io.to(newOwner.id).emit('user-joined', {
        users: Array.from(room.users.values()).map(u => ({
          id: u.id,
          username: u.username,
          isOwner: u.isOwner,
        })),
        userId: newOwner.id,
        isOwner: true,
        code: room.code,
        language: room.language,
      })
    }

    // Prepare updated users list
    const usersList = Array.from(room.users.values()).map(u => ({
      id: u.id,
      username: u.username,
      isOwner: u.isOwner,
    }))

    // Notify remaining users
    socket.to(roomId).emit('user-left', {
      users: usersList,
      username,
      userId: socket.id,
    })

    console.log(`${username} left room ${roomId} (${room.users.size} users remaining)`)

    // Clean up empty rooms
    cleanupEmptyRooms()
  }
})

const PORT = process.env.PORT || 3001

httpServer.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Socket.io server ready for connections`)
})

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully')
  httpServer.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
})

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully')
  httpServer.close(() => {
    console.log('Server closed')
    process.exit(0)
  })
})