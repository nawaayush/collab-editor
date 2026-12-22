# Collab Editor - Real-Time Collaborative Code Editor

A production-ready real-time collaborative code editor built with React, Monaco Editor, Socket.io, and Piston API.

## 🚀 Features

- **Real-time Collaboration**: Multiple users can edit code simultaneously with instant synchronization
- **Monaco Editor**: Full VS Code editing experience (syntax highlighting, IntelliSense, bracket matching)
- **Multi-language Support**: JavaScript, Python, C++, Java
- **Code Execution**: Run code instantly via Piston API (no API key required)
- **Real-time Chat**: Communicate with collaborators in-room
- **User Presence**: See who's online with colored avatars
- **Dark/Light Theme**: Toggle between VS Code dark and light themes
- **Room Management**: Create/join rooms with UUID-based room IDs

## 📁 Project Structure

```
collab-editor/
├── client/                 # React frontend (Vite)
│   ├── public/
│   │   └── favicon.svg
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   │   ├── Avatar.jsx
│   │   │   ├── Button.jsx
│   │   │   ├── Card.jsx
│   │   │   └── Input.jsx
│   │   ├── context/        # React contexts
│   │   │   ├── SocketContext.jsx
│   │   │   └── ThemeContext.jsx
│   │   ├── pages/          # Page components
│   │   │   ├── Editor.jsx
│   │   │   └── Home.jsx
│   │   ├── utils/
│   │   │   └── constants.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── server/                 # Node.js backend
│   ├── src/
│   │   └── index.js        # Express + Socket.io server
│   └── package.json
└── README.md
```

## 🛠️ Quick Start

### Prerequisites

- Node.js 18+ and npm
- Git (optional)

### Installation

1. **Clone/navigate to the project**
   ```bash
   cd collab-editor
   ```

2. **Install server dependencies**
   ```bash
   cd server
   npm install
   ```

3. **Install client dependencies**
   ```bash
   cd ../client
   npm install
   ```

### Development

Run both server and client concurrently (in separate terminals):

**Terminal 1 - Start Server:**
```bash
cd collab-editor/server
npm run dev
```
Server runs on `http://localhost:3001`

**Terminal 2 - Start Client:**
```bash
cd collab-editor/client
npm run dev
```
Client runs on `http://localhost:5173`

Open `http://localhost:5173` in multiple browser tabs to test collaboration.

### Production Build

**Build Client:**
```bash
cd collab-editor/client
npm run build
```
Output in `client/dist/`

**Start Production Server:**
```bash
cd collab-editor/server
npm start
```

## 🌐 Deployment

### Deploy Client to Vercel

1. Push the `client` folder to a Git repository
2. Import project in Vercel
3. Configure:
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
4. Add Environment Variable:
   - `VITE_SERVER_URL` = `https://your-server.onrender.com`
5. Deploy!

### Deploy Server to Render

1. Push the `server` folder to a Git repository
2. Create new **Web Service** in Render
3. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment**: Node
4. Add Environment Variables:
   - `PORT` = `10000` (Render default)
   - `NODE_ENV` = `production`
5. Deploy!
6. Note the Render URL (e.g., `https://collab-editor-server.onrender.com`)

### Update Client Config

After deploying server, update the client's environment variable:
- In Vercel: `VITE_SERVER_URL` = your Render URL
- Redeploy client

### CORS Configuration

The server is configured to accept connections from:
- `http://localhost:5173` (local dev)
- Your Vercel domain (add to `cors.origin` in `server/src/index.js` after deployment)

## 🔧 Configuration

### Environment Variables

**Client (`.env` in client folder):**
```env
VITE_SERVER_URL=http://localhost:3001
```

**Server (`.env` in server folder):**
```env
PORT=3001
NODE_ENV=development
```

### Supported Languages

| Language | Monaco ID | Piston Runtime | Version |
|----------|-----------|----------------|---------|
| JavaScript | `javascript` | `javascript` | 18.15.0 |
| Python | `python` | `python` | 3.10.0 |
| C++ | `cpp` | `cpp` | 10.2.0 |
| Java | `java` | `java` | 15.0.2 |

## 📡 Socket.io Events

### Client → Server

| Event | Payload | Description |
|-------|---------|-------------|
| `join-room` | `{ roomId, username }` | Join a collaboration room |
| `code-change` | `{ roomId, code, userId }` | Broadcast code changes |
| `sync-code` | `{ roomId }` | Request full code sync |
| `language-change` | `{ roomId, language, userId }` | Change editor language |
| `chat-message` | `{ roomId, message }` | Send chat message |
| `leave-room` | `{ roomId }` | Leave the room |

### Server → Client

| Event | Payload | Description |
|-------|---------|-------------|
| `user-joined` | `{ users, userId, isOwner, code, language }` | User joined / room state |
| `user-left` | `{ users, username, userId }` | User left the room |
| `code-update` | `{ code, userId }` | Remote code change |
| `sync-code` | `{ code, language }` | Full code sync response |
| `language-change` | `{ language, userId }` | Remote language change |
| `chat-message` | `{ userId, username, text, timestamp }` | New chat message |

## 🧪 Testing Collaboration

1. Open `http://localhost:5173` in first tab
2. Enter username, click "Create New Room"
3. Copy the room ID from the top bar
4. Open second tab, paste room ID, enter different username
5. Click "Join Room"
6. Edit code in either tab - changes sync instantly!

## 📝 Architecture Notes

### Real-time Sync Strategy

- **Operational Transformation-lite**: Last-write-wins with `isRemoteChange` flag to prevent echo loops
- **Server-authoritative**: Server stores canonical code state
- **Full sync on join**: New users receive complete code + language state
- **Debounced emissions**: Client only emits on actual content change

### Room State Management

- In-memory `Map` for room storage (suitable for demo/college project)
- Auto-cleanup of empty rooms on disconnect
- Owner transfer when owner leaves

### Code Execution

- Uses [Piston API](https://github.com/engineer-man/piston) (free, no auth)
- Supports stdout/stderr, compilation errors
- Language versions pinned for consistency

## 🎓 College Project / Portfolio Talking Points

1. **WebSockets vs Polling**: Explain why Socket.io (WebSockets) for real-time
2. **Conflict Resolution**: Discuss the `isRemoteChange` pattern for preventing infinite loops
3. **State Management**: React Context for global state (theme, socket)
4. **Component Architecture**: Reusable UI components with Tailwind
5. **Deployment**: Full-stack deployment with separate frontend/backend hosting
6. **Scalability**: How to add Redis adapter for multi-server Socket.io scaling

## 🐛 Troubleshooting

**Socket connection fails:**
- Check server is running on port 3001
- Verify CORS origin matches client URL
- Check browser console for connection errors

**Code doesn't sync:**
- Open DevTools → Network → WS tab
- Verify `code-change` and `code-update` events
- Check `isRemoteChange` logic in Editor.jsx

**Piston API fails:**
- Check network tab for API response
- Piston may have rate limits - wait and retry
- Verify language/runtime mapping in constants

## 📄 License

MIT License - Feel free to use for learning and portfolio projects!

## 🤝 Contributing

This is a learning project. Feel free to fork and enhance!

---

Built with ❤️ for real-time collaboration