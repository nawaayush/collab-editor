import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { v4 as uuidv4 } from 'uuid'
import Button from '../components/Button'
import Input from '../components/Input'
import Card from '../components/Card'
import { Code, Users, Zap, Shield, ArrowRight, Copy, Sparkles, Globe, Terminal, MessageSquare, Play, LayoutGrid } from 'lucide-react'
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

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 grid-bg opacity-60 pointer-events-none" />
      <div className="fixed top-1/4 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-3xl animate-pulse pointer-events-none" />
      <div className="fixed bottom-1/4 right-1/4 w-96 h-96 bg-pink-500/20 rounded-full blur-3xl animate-pulse pointer-events-none" style={{ animationDelay: '2s' }} />

      {/* Header */}
      <header className="relative z-50 border-b border-[var(--color-border)]/50 backdrop-blur-xl bg-[var(--color-background)]/60 sticky top-0">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:shadow-indigo-500/50 transition-all duration-300 group-hover:scale-105">
                <Code className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-[var(--color-text)] tracking-tight">Collab Editor</span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={toggleTheme}
                className="p-2.5 rounded-xl hover:bg-[var(--color-surface-hover)] transition-all duration-200 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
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
              <a
                href="https://github.com/nawaayush/collab-editor"
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-xl hover:bg-[var(--color-surface-hover)] transition-all duration-200 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 pt-20 pb-16">
        <div className="text-center mb-20">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass border border-[var(--color-border)] mb-8 animate-fade-in">
            <Sparkles className="w-4 h-4 text-[var(--color-primary)]" />
            <span className="text-sm font-medium text-[var(--color-text-muted)]">Real-time collaboration for teams</span>
          </div>

          <h1 className="text-5xl sm:text-7xl font-bold text-[var(--color-text)] mb-6 tracking-tight leading-tight animate-fade-in">
            Code together,
            <br />
            <span className="gradient-text">in real-time</span>
          </h1>

          <p className="text-lg sm:text-xl text-[var(--color-text-muted)] max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in">
            A collaborative code editor powered by Monaco Editor and Socket.io.
            Write, share, and execute code with your team in seconds.
          </p>

          <div className="flex items-center justify-center gap-4 animate-fade-in">
            <button
              onClick={() => document.getElementById('join-section').scrollIntoView({ behavior: 'smooth' })}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-500 to-pink-500 text-white font-semibold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-105 transition-all duration-300 flex items-center gap-2"
            >
              Get Started
              <ArrowRight className="w-5 h-5" />
            </button>
            <a
              href="https://github.com/nawaayush/collab-editor"
              target="_blank"
              rel="noopener noreferrer"
              className="px-6 py-3 rounded-xl glass border border-[var(--color-border)] text-[var(--color-text)] font-semibold hover:bg-[var(--color-surface-hover)] transition-all duration-300 flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              GitHub
            </a>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-20">
          {[
            { icon: Code, title: 'Monaco Editor', desc: 'Full VS Code experience', color: 'from-indigo-500 to-blue-500' },
            { icon: Users, title: 'Real-Time Sync', desc: 'Instant collaboration', color: 'from-pink-500 to-rose-500' },
            { icon: Terminal, title: 'Run Code', desc: '4 languages supported', color: 'from-emerald-500 to-teal-500' },
            { icon: MessageSquare, title: 'Live Chat', desc: 'Team communication', color: 'from-amber-500 to-orange-500' },
          ].map((feature, i) => (
            <div
              key={i}
              className="glass-card p-6 group hover:scale-[1.02] transition-all duration-300 cursor-pointer"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <feature.icon className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-[var(--color-text)] mb-1">{feature.title}</h3>
              <p className="text-sm text-[var(--color-text-muted)]">{feature.desc}</p>
            </div>
          ))}
        </div>

        {/* Create / Join Room Section */}
        <div id="join-section" className="grid grid-cols-1 lg:grid-cols-2 gap-6 max-w-4xl mx-auto">
          {/* Create Room */}
          <div className="glass-card p-8 group">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-500 flex items-center justify-center shadow-lg shadow-indigo-500/30 group-hover:scale-110 transition-transform duration-300">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[var(--color-text)]">Create New Room</h2>
                <p className="text-sm text-[var(--color-text-muted)]">Start a new coding session</p>
              </div>
            </div>

            <Input
              label="Your Username"
              placeholder="Enter your name"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              maxLength={30}
            />

            <button
              onClick={handleCreateRoom}
              disabled={isCreating || !username.trim()}
              className="w-full mt-6 px-6 py-3.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 text-white font-semibold shadow-lg shadow-indigo-500/30 hover:shadow-indigo-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 btn-shine"
            >
              {isCreating ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                <>
                  Create Room
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>

          {/* Join Room */}
          <div className="glass-card p-8 group">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-500 flex items-center justify-center shadow-lg shadow-pink-500/30 group-hover:scale-110 transition-transform duration-300">
                <Users className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[var(--color-text)]">Join Existing Room</h2>
                <p className="text-sm text-[var(--color-text-muted)]">Enter a shared room ID</p>
              </div>
            </div>

            <Input
              label="Room ID"
              placeholder="Paste room ID here"
              value={joinRoomId}
              onChange={(e) => setJoinRoomId(e.target.value.toLowerCase())}
              maxLength={36}
            />
            <div className="mt-4">
              <Input
                label="Your Username"
                placeholder="Enter your name"
                value={joinUsername}
                onChange={(e) => setJoinUsername(e.target.value)}
                maxLength={30}
              />
            </div>

            <button
              onClick={handleJoinRoom}
              disabled={isJoining || !joinRoomId.trim() || !joinUsername.trim()}
              className="w-full mt-6 px-6 py-3.5 rounded-xl bg-gradient-to-r from-pink-500 to-rose-500 text-white font-semibold shadow-lg shadow-pink-500/30 hover:shadow-pink-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2 btn-shine"
            >
              {isJoining ? (
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              ) : (
                <>
                  Join Room
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-20 text-center text-sm text-[var(--color-text-subtle)]">
          Built with React, Monaco Editor, Socket.io & Piston API
        </footer>
      </main>
    </div>
  )
}