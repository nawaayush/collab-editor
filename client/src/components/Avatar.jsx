import { getInitials, getAvatarColor } from '../utils/constants'

export default function Avatar({ username, userId, size = 'md', className = '' }) {
  const initials = getInitials(username)
  const color = getAvatarColor(userId)

  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  }

  return (
    <div
      className={`
        inline-flex items-center justify-center rounded-full font-semibold text-white
        ring-2 ring-white/10 shadow-lg
        ${sizes[size]}
        ${className}
      `}
      style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)` }}
      title={username}
      aria-label={username}
    >
      {initials}
    </div>
  )
}