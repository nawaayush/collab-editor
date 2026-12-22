# Setup Commands for Collab Editor

Run these commands in order to set up and run the project.

## 📋 Prerequisites Check

```bash
# Check Node.js version (should be 18+)
node --version

# Check npm version
npm --version
```

## 🗂️ Project Initialization (Already Done)

The project structure has been created. Here are the commands that were used:

```bash
# Create project directories
mkdir -p collab-editor/client collab-editor/server

# The package.json, config files, and source code have been written
```

## 📦 Install Dependencies

### Server
```bash
cd collab-editor/server
npm install
```

### Client
```bash
cd collab-editor/client
npm install
```

## 🏃‍♂️ Run in Development Mode

### Terminal 1 - Start Backend Server
```bash
cd collab-editor/server
npm run dev
```
Expected output:
```
Server running on port 3001
Socket.io server ready for connections
```

### Terminal 2 - Start Frontend Dev Server
```bash
cd collab-editor/client
npm run dev
```
Expected output:
```
  VITE v5.x.x  ready in xxx ms
  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

## 🌐 Access the Application

Open your browser and go to: **http://localhost:5173**

## ✅ Verify It Works

1. **Create Room**: Enter username, click "Create New Room"
2. **Copy Room ID**: Click the copy icon in top bar
3. **Open New Tab**: Paste room ID, enter different username, click "Join Room"
4. **Test Sync**: Type in editor - changes appear in both tabs instantly
5. **Test Run**: Write code, click "Run" - see output in bottom panel
6. **Test Chat**: Switch to Chat tab, send messages

## 🏗️ Production Build

### Build Client
```bash
cd collab-editor/client
npm run build
```
Output: `client/dist/` folder

### Run Production Server
```bash
cd collab-editor/server
npm start
```

## 🚀 Deploy Commands

### Deploy Server to Render

1. **Push server folder to GitHub**
```bash
cd collab-editor/server
git init
git add .
git commit -m "Initial server commit"
# Add your GitHub remote and push
```

2. **In Render Dashboard:**
   - New → Web Service
   - Connect your repo
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Add env vars: `PORT=10000`, `NODE_ENV=production`

### Deploy Client to Vercel

1. **Push client folder to GitHub** (separate repo or same)
```bash
cd collab-editor/client
git init
git add .
git commit -m "Initial client commit"
# Push to GitHub
```

2. **In Vercel Dashboard:**
   - Import Project
   - Framework: Vite
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Add Environment Variable: `VITE_SERVER_URL=https://your-render-url.onrender.com`

3. **Update Server CORS** (in server/src/index.js):
```javascript
origin: [
  'http://localhost:5173',
  'https://your-vercel-app.vercel.app'  // Add your Vercel domain
]
```

## 🔧 Common Issues & Fixes

### Port Already in Use
```bash
# Kill process on port 3001
npx kill-port 3001

# Kill process on port 5173
npx kill-port 5173
```

### Socket Connection Failed
- Ensure server is running on port 3001
- Check browser console for CORS errors
- Verify `vite.config.js` proxy config matches server port

### Monaco Editor Not Loading
- Clear browser cache
- Check network tab for failed chunk loads
- Ensure `@monaco-editor/react` is installed

### Piston API Errors
- API may be rate limited - wait 30 seconds
- Check https://github.com/engineer-man/piston for status
- Verify language mapping in `client/src/utils/constants.js`

## 📝 Quick Test Checklist

- [ ] Server starts without errors
- [ ] Client compiles without errors
- [ ] Home page loads with dark theme
- [ ] Create room generates UUID
- [ ] Join room works with room ID
- [ ] Two tabs sync code in real-time
- [ ] Language selector changes syntax highlighting
- [ ] Run button executes code via Piston
- [ ] Chat messages appear in both tabs
- [ ] User list shows both users
- [ ] Leave room returns to home
- [ ] Theme toggle works
- [ ] Copy room ID works

## 🎯 One-Command Start (Windows PowerShell)

```powershell
# Run both servers in separate windows
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd collab-editor/server; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd collab-editor/client; npm run dev"
```

## 🎯 One-Command Start (Mac/Linux/bash)

```bash
# Run both in background
(cd collab-editor/server && npm run dev) &
(cd collab-editor/client && npm run dev) &

# Or use concurrently if installed
# npm install -g concurrently
# concurrently "cd server && npm run dev" "cd client && npm run dev"
```