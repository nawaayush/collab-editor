import { Routes, Route } from 'react-router-dom'
import Home from './pages/Home'
import Editor from './pages/Editor'
import { ThemeProvider } from './context/ThemeContext'
import { SocketProvider } from './context/SocketContext'

function App() {
  return (
    <ThemeProvider>
      <SocketProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/room/:roomId" element={<Editor />} />
        </Routes>
      </SocketProvider>
    </ThemeProvider>
  )
}

export default App