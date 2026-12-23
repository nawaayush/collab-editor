import { useState, useEffect, useRef, useCallback } from 'react'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import { Editor as MonacoEditor } from '@monaco-editor/react'
import toast from 'react-hot-toast'
import { useSocket } from '../context/SocketContext'
import { useTheme } from '../context/ThemeContext'
import { LANGUAGES, DEFAULT_CODE, PISTON_API_URL } from '../utils/constants'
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
  Check,
  ArrowLeft,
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
  const [activePanel, setActivePanel] = useState('output')
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [output, setOutput] = useState('')
  const [isRunning, setIsRunning] = useState(false)
  const [runError, setRunError] = useState(null)
  const [showLangMenu, setShowLangMenu] = useState(false)
  const [copied, setCopied] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)

  // Initialize socket listeners
  useEffect(() => {
    if (!socket?.connected) return

    emit('join-room', { roomId, username })

    const handleUserJoined = (data) => {
      setUsers(data.users)
      setCurrentUserId(data.userId)
      setIsOwner(data.isOwner)
      if (data.code) {
        setIsRemoteChange(true)
        setCode(data.code)
        lastCodeRef.current = data.code
      }
      if (data.language) {
        setLanguage(data.language)
      }
    }

    const handleUserLeft = (data) => {
      setUsers(data.users)
      toast(`${data.username} left the room`, { icon: '👋', style: { background: 'var(--color-surface-elevated)', color: 'var(--color-text)' } })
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
      if (data.language) setLanguage(data.language)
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

  const handleEditorChange = useCallback((value) => {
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

  const handleLanguageChange = (newLanguage) => {
    setLanguage(newLanguage)
    emit('language-change', { roomId, language: newLanguage, userId: currentUserId })
    setShowLangMenu(false)
  }

  const copyRoomId = async () => {
    await navigator.clipboard.writeText(roomId)
    setCopied(true)
    toast.success('Room ID copied!')
    setTimeout(() => setCopied(false), 2000)
  }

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
          setRunError(`Exit code ${data.run.code}`)
        }
      } else if (data.compile && data.compile.output) {
        setOutput(data.compile.output)
        setRunError('Compilation failed')
      } else if (data.message) {
        setRunError(data.message)
      } else {
        setOutput('✅ Code executed successfully (no output)')
      }
    } catch (error) {
      setRunError('Failed to execute code. Please try again.')
      console.error('Execution error:', error)
    } finally {
      setIsRunning(false)
    }
  }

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

  const handleLeaveRoom = () => {
    navigate('/')
  }

  const currentLang = LANGUAGES.find(l => l.id === language) || LANGUAGES[0]

  return (
    <div className="h-screen flex flex-col bg-[var(--color-background)] relative overflow-hidden">
      {/* Subtle grid background */}
      <div className="fixed inset-0 grid-bg opacity-30 pointer-events-none" />

      {/* Top Bar */}
      <header className="relative z-20 border-b border-[var(--color-border)]/50 backdrop-blur-xl bg-[var(--color-background)]/70">
        <div className="px-4 h-14 flex items-center justify-between gap-4">
          {/* Left: Back + Logo + Room Info */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleLeaveRoom}
              className="p-2 rounded-lg hover:bg-[var(--color-surface-hover)] transition-colors text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              title="Leave Room"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Code className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block">
              <h1 className="font-bold text-[var(--color-text)] text-sm tracking-tight">Collab Editor</h1>
              <p className="text-xs text-[var(--color-text-muted)] font-mono">Room: {roomId.slice(0, 8)}...</p>
            </div>
          </div>

          {/* Center: Language Selector & Theme */}
          <div className="flex items-center gap-2">
            {/* Language Selector */}
            <div className="relative">
              <button
                onClick={() => setShowLangMenu(!showLangMenu)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-sm font-medium text-[var(--color-text)] hover:bg-[var(--color-surface-hover)] transition-all duration-200"
              >
                <span className="font-mono">{currentLang.label}</span>
                <ChevronDown className={`w-4 h-4 transition-transform ${showLangMenu ? 'rotate-180' : ''}`} />
              </button>
              {showLangMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowLangMenu(false)} />
                  <div className="absolute right-0 mt-2 w-48 glass rounded-xl shadow-2xl py-2 z-50 animate-fade-in border border-[var(--color-border)]">
                    {LANGUAGES.map(lang => (
                      <button
                        key={lang.id}
                        onClick={() => handleLanguageChange(lang.id)}
                        className={`w-full px-4 py-2.5 text-left text-sm transition-all duration-200 flex items-center gap-3 ${
                          language === lang.id
                            ? 'bg-indigo-500/10 text-indigo-400'
                            : 'text-[var(--color-text)] hover:bg-[var(--color-surface-hover)]'
                        }`}
                      >
                        <span className="w-2 h-2 rounded-full bg-current" />
                        {lang.label}
                        {language === lang.id && <Check className="w-4 h-4 ml-auto" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] transition-all duration-200 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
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
            <button
              onClick={copyRoomId}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[var(--color-surface)] border border-[var(--color-border)] text-sm font-medium text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)] transition-all duration-200"
              title="Copy Room ID"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span className="hidden sm:inline">{copied ? 'Copied!' : 'Copy ID'}</span>
            </button>
            <button
              onClick={handleRunCode}
              disabled={isRunning || !code.trim()}
              className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-sm font-semibold shadow-lg shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-[1.02] active:scale-[0.98] transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {isRunning ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Play className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">Run</span>
            </button>
            <button
              onClick={handleLeaveRoom}
              className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all duration-200"
              title="Leave Room"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden relative z-10">
        {/* Left Sidebar: Users */}
        <aside className={`border-r border-[var(--color-border)]/50 bg-[var(--color-surface)]/50 backdrop-blur-xl flex-shrink-0 flex flex-col transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-0 overflow-hidden'}`}>
          <div className="p-4 border-b border-[var(--color-border)]/50">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-[var(--color-text)] flex items-center gap-2 text-sm">
                <Users className="w-4 h-4 text-indigo-400" />
                Collaborators
                <span className="px-2 py-0.5 rounded-full bg-[var(--color-surface-hover)] text-xs text-[var(--color-text-muted)]">
                  {users.length}
                </span>
              </h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-1 rounded hover:bg-[var(--color-surface-hover)] transition-colors text-[var(--color-text-muted)]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {users.map(user => (
              <div
                key={user.id}
                className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                  user.id === currentUserId
                    ? 'bg-indigo-500/10 border border-indigo-500/20'
                    : 'hover:bg-[var(--color-surface-hover)] border border-transparent'
                }`}
              >
                <Avatar
                  username={user.username}
                  userId={user.id}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-[var(--color-text)] truncate text-sm">
                    {user.username} {user.id === currentUserId && <span className="text-[var(--color-text-muted)]">(You)</span>}
                  </p>
                  {user.isOwner && (
                    <span className="text-xs text-indigo-400 font-medium">Owner</span>
                  )}
                </div>
                {user.id === currentUserId && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-lg shadow-emerald-400/50 animate-pulse" />
                )}
              </div>
            ))}
            {users.length === 0 && (
              <div className="text-center py-8">
                <div className="w-12 h-12 rounded-full bg-[var(--color-surface-hover)] flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6 text-[var(--color-text-muted)]" />
                </div>
                <p className="text-sm text-[var(--color-text-muted)]">Waiting for users...</p>
              </div>
            )}
          </div>
          <div className="p-4 border-t border-[var(--color-border)]/50">
            <button
              onClick={handleLeaveRoom}
              className="w-full px-4 py-2.5 rounded-xl bg-red-500/10 text-red-400 font-medium text-sm hover:bg-red-500/20 transition-all duration-200 flex items-center justify-center gap-2"
            >
              <X className="w-4 h-4" />
              Leave Room
            </button>
          </div>
        </aside>

        {/* Toggle Sidebar Button (when closed) */}
        {!sidebarOpen && (
          <button
            onClick={() => setSidebarOpen(true)}
            className="absolute left-4 top-4 z-20 p-2 rounded-lg glass border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] transition-all duration-200 text-[var(--color-text-muted)]"
          >
            <Users className="w-5 h-5" />
          </button>
        )}

        {/* Main Editor Area */}
        <main className="flex-1 flex flex-col min-w-0 relative">
          {/* Monaco Editor */}
          <div className="flex-1 relative overflow-hidden">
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
                padding: { top: 16, bottom: 16 },
                fontLigatures: true,
              }}
              defaultValue={DEFAULT_CODE[language] || ''}
            />
          </div>

          {/* Bottom Panel: Output & Chat */}
          <div className="border-t border-[var(--color-border)]/50 bg-[var(--color-surface)]/50 backdrop-blur-xl flex-shrink-0">
            {/* Panel Tabs */}
            <div className="flex border-b border-[var(--color-border)]/50 px-2">
              <button
                onClick={() => setActivePanel('output')}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all duration-200 relative ${
                  activePanel === 'output'
                    ? 'text-indigo-400'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                <Terminal className="w-4 h-4" />
                Output
                {activePanel === 'output' && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-indigo-500 to-pink-500 rounded-full" />
                )}
              </button>
              <button
                onClick={() => setActivePanel('chat')}
                className={`flex items-center gap-2 px-4 py-2.5 text-sm font-medium transition-all duration-200 relative ${
                  activePanel === 'chat'
                    ? 'text-indigo-400'
                    : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                Chat
                {messages.length > 0 && (
                  <span className="w-5 h-5 text-xs bg-indigo-500 text-white rounded-full flex items-center justify-center font-semibold">
                    {messages.length > 99 ? '99+' : messages.length}
                  </span>
                )}
                {activePanel === 'chat' && (
                  <span className="absolute bottom-0 left-2 right-2 h-0.5 bg-gradient-to-r from-indigo-500 to-pink-500 rounded-full" />
                )}
              </button>
            </div>

            {/* Panel Content */}
            <div className="h-56 overflow-hidden">
              {/* Output Panel */}
              {activePanel === 'output' && (
                <div className="h-full flex flex-col">
                  <div className="px-4 py-2 border-b border-[var(--color-border)]/50 flex items-center justify-between">
                    <span className="text-xs font-medium text-[var(--color-text-muted)] uppercase tracking-wider">Console Output</span>
                    {runError && (
                      <span className="text-xs text-red-400 flex items-center gap-1.5">
                        <XCircle className="w-3.5 h-3.5" />
                        {runError}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 font-mono text-sm text-[var(--color-text)] bg-[var(--color-background)]/50">
                    {isRunning ? (
                      <div className="flex items-center gap-3 text-[var(--color-text-muted)]">
                        <Loader2 className="w-4 h-4 animate-spin text-indigo-400" />
                        <span>Running code...</span>
                      </div>
                    ) : output ? (
                      <pre className="whitespace-pre-wrap break-all leading-relaxed">{output}</pre>
                    ) : (
                      <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
                        <Terminal className="w-4 h-4" />
                        <span>No output yet. Click "Run" to execute your code.</span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Chat Panel */}
              {activePanel === 'chat' && (
                <div className="h-full flex flex-col">
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    {messages.length === 0 ? (
                      <div className="flex flex-col items-center justify-center h-full text-[var(--color-text-muted)]">
                        <MessageSquare className="w-10 h-10 mb-3 opacity-30" />
                        <p className="text-sm">No messages yet. Start the conversation!</p>
                      </div>
                    ) : (
                      messages.map((msg, index) => (
                        <div
                          key={index}
                          className={`flex gap-3 ${msg.userId === currentUserId ? 'flex-row-reverse' : ''}`}
                        >
                          <Avatar
                            username={msg.username}
                            userId={msg.userId}
                            size="sm"
                          />
                          <div className={`max-w-[75%] ${msg.userId === currentUserId ? 'text-right' : ''}`}>
                            <div className={`inline-block px-4 py-2.5 rounded-2xl text-sm ${
                              msg.userId === currentUserId
                                ? 'bg-gradient-to-r from-indigo-500 to-pink-500 text-white rounded-tr-sm'
                                : 'bg-[var(--color-surface-hover)] text-[var(--color-text)] rounded-tl-sm'
                            }`}>
                              {msg.userId !== currentUserId && (
                                <p className="font-semibold text-xs mb-1 opacity-80">{msg.username}</p>
                              )}
                              <p className="leading-relaxed">{msg.text}</p>
                            </div>
                            <p className="text-xs text-[var(--color-text-subtle)] mt-1 px-2">
                              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="p-3 border-t border-[var(--color-border)]/50">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                        placeholder="Type a message..."
                        className="flex-1 px-4 py-2.5 rounded-xl bg-[var(--color-surface)] border border-[var(--color-border)] text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-indigo-500/50 text-sm transition-all"
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={!newMessage.trim()}
                        className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-pink-500 text-white font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-indigo-500/30 transition-all duration-200"
                      >
                        <Send className="w-4 h-4" />
                      </button>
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