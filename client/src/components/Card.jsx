import { forwardRef } from 'react'

const Card = forwardRef(({
  children,
  className = '',
  padding = 'p-6',
  ...props
}, ref) => {
  return (
    <div
      ref={ref}
      className={`
        glassy rounded-xl
        ${padding}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  )
})

Card.displayName = 'Card'
export default Card