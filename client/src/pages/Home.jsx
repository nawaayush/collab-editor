import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { v4 as uuidv4 } from 'uuid'
import Button from '../components/Button'
import Input from '../components/Input'
import Card from '../components/Card'
import { Code, Users, Zap, Shield, ArrowRight, Copy } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

export default function Home() {
  const navigate = useNavigate()
  const { theme, toggleTheme } = useTheme()
  const [joinRoomId, setJoinRoomId] = useState('')
  const [username, setUsername] = useState('')
  const [joinUsername, setJoinUsername] = useState('')
  const [isCreating, setIsCreating] = useState(false)
  const [isJoining, setIsJoining] = useState(false)

  const handleCreateRoom = async () => {
    if (!username.trim()) {
      toast.error('Please enter a username')
      return
    }

    setIsCreating(true)
    try {
      const roomId = uuidv4()
      toast.success('Room created!')
      navigate(`/room/${roomId}?username=${encodeURIComponent(username.trim())}`)
    } catch (error) {
      toast.error('Failed to create room')
    } finally {
      setIsCreating(false)
    }
  }

  const handleJoinRoom = () => {
    if (!joinRoomId.trim()) {
      toast.error('Please enter a room ID')
      return
    }
    if (!joinUsername.trim()) {
      toast.error('Please enter a username')
      return
    }

    setIsJoining(true)
    try {
      toast.success('Joining room...')
      navigate(`/room/${joinRoomId.trim()}?username=${encodeURIComponent(joinUsername.trim())}`)
    } catch (error) {
      toast.error('Failed to join room')
    } finally {
      setIsJoining(false)
    }
  }

  const copyRoomId = (roomId) => {
    navigator.clipboard.writeText(roomId)
    toast.success('Room ID copied!')
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)] flex items-center justify-center">
                <Code className="w-5 h-5 text-[var(--color-background)]" />
              </div>
              <span className="text-xl font-bold text-[var(--color-text)]">Collab Editor</span>
            </div>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg hover:bg-[var(--color-surface-hover)] transition-colors"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-4xl">
          {/* Hero Section */}
          <div className="text-center mb-12 animate-fade-in">
            <h1 className="text-4xl sm:text-5xl font-bold text-[var(--color-text)] mb-4">
              Real-Time Collaborative
              <br />
              <span className="text-[var(--color-primary)]">Code Editor</span>
            </h1>
            <p className="text-lg sm:text-xl text-[var(--color-text-muted)] max-w-2xl mx-auto">
              Code together in real-time with your team. Create rooms, share code, and run it instantly
              with Monaco Editor powered by Piston API.
            </p>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <Card className="text-center">
              <div className="w-12 h-12 rounded-xl bg-[var(--color-primary)]/20 flex items-center justify-center mx-auto mb-4">
                <Code className="w-6 h-6 text-[var(--color-primary)]" />
              </div>
              <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">Monaco Editor</h3>
              <p className="text-[var(--color-text-muted)]">Full VS Code editing experience with syntax highlighting, IntelliSense, and more</p>
            </Card>
            <Card className="text-center">
              <div className="w-12 h-12 rounded-xl bg-[var(--color-accent)]/20 flex items-center justify-center mx-auto mb-4">
                <Users className="w-6 h-6 text-[var(--color-accent)]" />
              </div>
              <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">Real-Time Sync</h3>
              <p className="text-[var(--color-text-muted)]">See changes instantly across all collaborators with Socket.io</p>
            </Card>
            <Card className="text-center">
              <div className="w-12 h-12 rounded-xl bg-[#3fb950]/20 flex items-center justify-center mx-auto mb-4">
                <Zap className="w-6 h-6 text-[#3fb950]" />
              </div>
              <h3 className="text-lg font-semibold text-[var(--color-text)] mb-2">Run Code Instantly</h3>
              <p className="text-[var(--color-text-muted)]">Execute code in 4 languages via Piston API - no setup required</p>
            </Card>
          </div>

          {/* Create / Join Room */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Create Room */}
            <Card className="animate-slide-in">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/20 flex items-center justify-center">
                  <Zap className="w-5 h-5 text-[var(--color-primary)]" />
                </div>
                <h2 className="text-2xl font-bold text-[var(--color-text)]">Create New Room</h2>
              </div>
              <p className="text-[var(--color-text-muted)] mb-6">
                Start a new coding session. Share the room ID with others to collaborate.
              </p>
              <Input
                label="Your Username"
                placeholder="Enter your name"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                maxLength={30}
              />
              <Button
                onClick={handleCreateRoom}
                disabled={isCreating || !username.trim()}
                className="w-full mt-6"
                size="lg"
                loading={isCreating}
              >
                Create Room
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Card>

            {/* Join Room */}
            <Card className="animate-slide-in" style={{ animationDelay: '100ms' }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-lg bg-[var(--color-accent)]/20 flex items-center justify-center">
                  <Users className="w-5 h-5 text-[var(--color-accent)]" />
                </div>
                <h2 className="text-2xl font-bold text-[var(--color-text)]">Join Existing Room</h2>
              </div>
              <p className="text-[var(--color-text-muted)] mb-6">
                Enter a room ID shared with you to join a collaborative session.
              </p>
              <Input
                label="Room ID"
                placeholder="Enter room ID (UUID)"
                value={joinRoomId}
                onChange={(e) => setJoinRoomId(e.target.value.toLowerCase())}
                maxLength={36}
              />
              <Input
                label="Your Username"
                placeholder="Enter your name"
                value={joinUsername}
                onChange={(e) => setJoinUsername(e.target.value)}
                maxLength={30}
                className="mt-4"
              />
              <Button
                onClick={handleJoinRoom}
                disabled={isJoining || !joinRoomId.trim() || !joinUsername.trim()}
                className="w-full mt-6"
                size="lg"
                loading={isJoining}
              >
                Join Room
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Card>
          </div>

          {/* Info */}
          <div className="mt-12 text-center">
            <p className="text-[var(--color-text-muted)] text-sm">
              Built with React, Monaco Editor, Socket.io, and Piston API
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]/80 backdrop-blur-md py-6">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-[var(--color-text-muted)]">
          Collab Editor — Real-time collaborative coding for teams
        </div>
      </footer>
    </div>
  )
}