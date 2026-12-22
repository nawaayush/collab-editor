import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { Editor as MonacoEditor } from '@monaco-editor/react'
import toast from 'react-hot-toast'
import { useSocket } from '../context/SocketContext'
import { useTheme } from '../context/ThemeContext'
import { LANGUAGES, DEFAULT_CODE, PISTON_API_URL, getInitials, getAvatarColor } from '../utils/constants'
import Button from '../components/Button'
import Card from '../components/Card'
import Avatar from '../components/Avatar'
import {
  Code,
  Copy,
  Users,
  MessageSquare,
  Terminal,
  X,
  ChevronDown,
  Send,
  Play,
  Loader2,
  XCircle,
} from 'lucide-react'

const PISTON_RUNTIMES = {
  javascript: { language: 'javascript', version: '18.15.0' },
  python: { language: 'python', version: '3.10.0' },
  cpp: { language: 'cpp', version: '10.2.0' },
  java: { language: 'java', version: '15.0.2' },
}

export default function Editor() {
  const { roomId } = useParams()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { socket, isConnected, emit, on, off } = useSocket()
  const { theme, toggleTheme } = useTheme()

  // User state
  const username = searchParams.get('username') || 'Anonymous'
  const [users, setUsers] = useState([])
  const [currentUserId, setCurrentUserId] = useState(null)
  const [isOwner, setIsOwner] = useState(false)

  // Editor state
  const [code, setCode] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [isRemoteChange, setIsRemoteChange] = useState(false)
  const editorRef = useRef(null)
  const lastCodeRef = useRef('')

  // UI state
  const [showChat, setShowChat] = useState(false)
  const [showOutput, setShowOutput] = useState(true)
  const [activePanel, setActivePanel] = useState('output') // 'output' | 'chat'
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [output, setOutput] = useState('')
  const [isRunning, setIsRunning] = useState(false)
  const [runError, setRunError] = useState(null)
  const [showLangMenu, setShowLangMenu] = useState(false)

  // Initialize socket listeners
  useEffect(() => {
    if (!socket?.connected) return

    // Join room
    emit('join-room', { roomId, username })

    // Socket event handlers
    const handleUserJoined = (data) => {
      setUsers(data.users)
      setCurrentUserId(data.userId)
      setIsOwner(data.isOwner)
      if (data.code) {
        setIsRemoteChange(true)
        setCode(data.code)
        lastCodeRef.current = data.code
      }
    }

    const handleUserLeft = (data) => {
      setUsers(data.users)
      toast(`${data.username} left the room`, { icon: '👋' })
    }

    const handleCodeUpdate = (data) => {
      if (data.userId !== currentUserId) {
        setIsRemoteChange(true)
        setCode(data.code)
        lastCodeRef.current = data.code
      }
    }

    const handleSyncCode = (data) => {
      setIsRemoteChange(true)
      setCode(data.code)
      lastCodeRef.current = data.code
    }

    const handleLanguageChange = (data) => {
      if (data.userId !== currentUserId) {
        setLanguage(data.language)
      }
    }

    const handleChatMessage = (data) => {
      setMessages(prev => [...prev, data])
    }

    on('user-joined', handleUserJoined)
    on('user-left', handleUserLeft)
    on('code-update', handleCodeUpdate)
    on('sync-code', handleSyncCode)
    on('language-change', handleLanguageChange)
    on('chat-message', handleChatMessage)

    return () => {
      off('user-joined', handleUserJoined)
      off('user-left', handleUserLeft)
      off('code-update', handleCodeUpdate)
      off('sync-code', handleSyncCode)
      off('language-change', handleLanguageChange)
      off('chat-message', handleChatMessage)
      emit('leave-room', { roomId })
    }
  }, [socket, roomId, username, emit, on, off, currentUserId])

  // Handle code changes from Monaco
  const handleEditorChange = useCallback((value, event) => {
    if (isRemoteChange) {
      setIsRemoteChange(false)
      return
    }

    if (value !== lastCodeRef.current) {
      lastCodeRef.current = value
      setCode(value)
      emit('code-change', { roomId, code: value, userId: currentUserId })
    }
  }, [roomId, currentUserId, emit, isRemoteChange])

  // Handle language change
  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage)
    emit('language-change', { roomId, language: newLanguage, userId: currentUserId })
  }

  // Copy room ID
  const copyRoomId = () => {
    navigator.clipboard.writeText(roomId)
    toast.success('Room ID copied to clipboard!')
  }

  // Run code via Piston API
  const handleRunCode = async () => {
    if (!code.trim()) {
      toast.error('No code to run')
      return
    }

    setIsRunning(true)
    setRunError(null)
    setOutput('')

    const runtime = PISTON_RUNTIMES[language]
    if (!runtime) {
      setRunError('Language not supported')
      setIsRunning(false)
      return
    }

    try {
      const response = await fetch(PISTON_API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: runtime.language,
          version: runtime.version,
          files: [{ content: code }],
        }),
      })

      const data = await response.json()

      if (data.run && data.run.output) {
        setOutput(data.run.output)
        if (data.run.code !== 0) {
          setRunError(`Process exited with code ${data.run.code}`)
        }
      } else if (data.compile && data.compile.output) {
        setOutput(data.compile.output)
        setRunError('Compilation failed')
      } else if (data.message) {
        setRunError(data.message)
      } else {
        setOutput('Code executed successfully (no output)')
      }
    } catch (error) {
      setRunError('Failed to execute code. Please try again.')
      console.error('Execution error:', error)
    } finally {
      setIsRunning(false)
    }
  }

  // Send chat message
  const handleSendMessage = () => {
    if (!newMessage.trim()) return
    const message = {
      userId: currentUserId,
      username,
      text: newMessage.trim(),
      timestamp: Date.now(),
    }
    emit('chat-message', { roomId, message })
    setNewMessage('')
  }

  // Handle leave room
  const handleLeaveRoom = () => {
    navigate('/')
  }

  // Get current language info
  const currentLang = LANGUAGES.find(l => l.id === language) || LANGUAGES[0]

  // Check if user is in users list (for avatar colors)
  const currentUser = users.find(u => u.id === currentUserId)

  return (
    <div className="h-screen flex flex-col bg-[var(--color-background)]">
      {/* Top Bar */}
      <header className="border-b border-[var(--color-border)] bg-[var(--color-surface)] flex-shrink-0">
        <div className="max-w-full mx-auto px-4 h-14 flex items-center justify-between">
          {/* Left: Logo & Room Info */}
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 rounded-lg bg-[var(--color-primary)] flex items-center justify-center">
              <Code className="w-5 h-5 text-[var(--color-background)]" />
            </div>
            <div>
              <h1 className="font-bold text-[var(--color-text)]">Collab Editor</h1>
              <p className="text-xs text-[var(--color-text-muted)] font-mono">Room: {roomId.slice(0, 8)}...</p>
            </div>
          </div>

          {/* Center: Language Selector & Theme */}
          <div className="flex items-center gap-3">
            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--color-surface-hover)] border border-[var(--color-border)] text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-border)] transition-colors"
              >
                <span className="font-mono">{currentLang.label}</span>
                <ChevronDown className="w-4 h-4" />
              </button>
              {showLangMenu && (
                <div className="absolute right-0 mt-1 w-40 glassy rounded-lg shadow-lg py-1 z-50 animate-fade-in">
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.id}
                      onClick={() => {
                        handleLanguageChange(lang.id)
                        setShowLangMenu(false)
                      }}
                      className={`w-full px-3 py-2 text-left text-sm transition-colors ${
                        language === lang.id
                          ? 'bg-[var(--color-primary)]/20 text-[var(--color-primary)]'
                          : 'text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]'
                      }`}
                    >
                      {lang.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-[var(--color-surface-hover)] border border-[var(--color-border)] hover:bg-[var(--color-border)] transition-colors"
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

          {/* Right: Copy Room ID, Run Code, Leave */}
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={copyRoomId} title="Copy Room ID">
              <Copy className="w-5 h-5" />
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={handleRunCode}
              disabled={isRunning || !code.trim()}
              loading={isRunning}
              className="hidden sm:flex"
            >
              <Play className="w-4 h-4" />
              Run
            </Button>
            <Button variant="danger" size="icon" onClick={handleLeaveRoom} title="Leave Room">
              <X className="w-5 h-5" />
            </Button>
          </div>
        </div>

        {/* Language dropdown menu state */}
        {showLangMenu && (
          <div
            className="fixed inset-0 z-40"
            onClick={() => setShowLangMenu(false)}
            aria-hidden="true"
          />
        )}
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: Users */}
        <aside className="w-64 border-r border-[var(--color-border)] bg-[var(--color-surface)] flex-shrink-0 flex flex-col">
          <div className="p-4 border-b border-[var(--color-border)]">
            <h2 className="font-semibold text-[var(--color-text)] flex items-center gap-2">
              <Users className="w-5 h-5" />
              Collaborators ({users.length})
            </h2>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {users.map(user => (
              <div
                key={user.id}
                className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                  user.id === currentUserId ? 'bg-[var(--color-primary)]/10' : 'hover:bg-[var(--color-surface-hover)]'
                }`}
              >
                <Avatar
                  username={user.username}
                  userId={user.id}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[var(--color-text)] truncate">
                    {user.username} {user.id === currentUserId && '(You)'}
                  </p>
                  {user.isOwner && (
                    <span className="text-xs text-[var(--color-primary)]">Owner</span>
                  )}
                </div>
                {user.id === currentUserId && (
                  <span className="w-2 h-2 rounded-full bg-[#3fb950]" title="Connected" />
                )}
              </div>
            ))}
            {users.length === 0 && (
              <p className="text-center text-[var(--color-text-muted)] py-8">Waiting for users...</p>
            )}
          </div>
          <div className="p-4 border-t border-[var(--color-border)]">
            <Button variant="danger" onClick={handleLeaveRoom} className="w-full" size="sm">
              <X className="w-4 h-4" />
              Leave Room
            </Button>
          </div>
        </aside>

        {/* Main Editor Area */}
        <main className="flex-1 flex flex-col min-w-0 relative">
          {/* Monaco Editor */}
          <div className="flex-1 relative" style={{ height: 'calc(100% - 200px)', minHeight: 300 }}>
            <MonacoEditor
              ref={editorRef}
              height="100%"
              language={currentLang.monaco}
              theme={theme === 'dark' ? 'vs-dark' : 'vs'}
              value={code}
              onChange={handleEditorChange}
              options={{
                minimap: { enabled: false },
                fontSize: 14,
                lineNumbers: 'on',
                renderLineHighlight: 'all',
                scrollBeyondLastLine: false,
                automaticLayout: true,
                tabSize: 2,
                wordWrap: 'on',
                bracketPairColorization: { enabled: true },
                guides: { bracketPairs: true },
                smoothScrolling: true,
                cursorBlinking: 'smooth',
                cursorSmoothCaretAnimation: 'on',
              }}
              defaultValue={DEFAULT_CODE[language] || ''}
            />
          </div>

          {/* Bottom Panel: Output & Chat */}
          <div className="border-t border-[var(--color-border)] bg-[var(--color-surface)] flex-shrink-0">
            {/* Panel Tabs */}
            <div className="flex border-b border-[var(--color-border)] px-2">
              <button
                onClick={() => setActivePanel('output')}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${
                  activePanel === 'output'
                    ? 'text-[var(--color-primary)] border-b-2 border-[var(--color-primary)]'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                <Terminal className="w-4 h-4" />
                Output
              </button>
              <button
                onClick={() => setActivePanel('chat')}
                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium transition-colors ${
                  activePanel === 'chat'
                    ? 'text-[var(--color-primary)] border-b-2 border-[var(--color-primary)]'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                Chat
                {messages.length > 0 && (
                  <span className="w-5 h-5 text-xs bg-[var(--color-primary)] text-[var(--color-background)] rounded-full flex items-center justify-center">
                {messages.length > 99 ? '99+' : messages.length}
              </span>
                )}
              </button>
            </div>

            {/* Panel Content */}
            <div className="h-64 overflow-hidden">
              {/* Output Panel */}
              {activePanel === 'output' && (
                <div className="h-full flex flex-col">
                  <div className="p-3 border-b border-[var(--color-border)] flex items-center justify-between">
                    <span className="text-sm font-medium text-[var(--color-text-muted)]">Console Output</span>
                    {runError && (
                      <span className="text-xs text-[#f85149] flex items-center gap-1">
                        <XCircle className="w-3 h-3" />
                        {runError}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 overflow-y-auto p-3 font-mono text-sm text-[var(--color-text)] bg-[var(--color-background)]">
                    {isRunning ? (
                      <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Running code...
                      </div>
                    ) : output ? (
                      <pre className="whitespace-pre-wrap word-break-break-all">{output}</pre>
                    ) : (
                      <p className="text-[var(--color-text-muted)]">No output yet. Click "Run" to execute your code.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Chat Panel */}
              {activePanel === 'chat' && (
                <div className="h-full flex flex-col">
                  <div className="flex-1 overflow-y-auto p-3 space-y-3">
                    {messages.length === 0 ? (
                      <p className="text-center text-[var(--color-text-muted)] py-8">No messages yet. Start the conversation!</p>
                    ) : (
                      messages.map((msg, index) => (
                        <div
                          key={index}
                          className={`flex gap-2 ${msg.userId === currentUserId ? 'flex-row-reverse' : ''}`}
                        >
                          <Avatar
                            username={msg.username}
                            userId={msg.userId}
                            size="sm"
                          />
                          <div className={`max-w-[70%] ${msg.userId === currentUserId ? 'text-right' : ''}`}>
                            <div className={`inline-block px-3 py-2 rounded-2xl text-sm ${
                              msg.userId === currentUserId
                                ? 'bg-[var(--color-primary)] text-[var(--color-background)] rounded-tr-none'
                                : 'bg-[var(--color-surface-hover)] text-[var(--color-text)] rounded-tl-none'
                            }`}>
                              <p className="font-medium text-xs mb-0.5">{msg.username}</p>
                              <p>{msg.text}</p>
                            </div>
                            <p className="text-xs text-[var(--color-text-muted)] mt-1 px-1">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-3 border-t border-[var(--color-border)]">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type a message..."
                        className="flex-1 px-3 py-2 rounded-lg bg-[var(--color-background)] border border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent text-sm"
                      />
                      <Button
                        variant="primary"
                        size="icon"
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim()}
                      >
                        <Send className="w-5 h-5" />
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}