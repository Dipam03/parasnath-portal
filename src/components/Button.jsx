import React from 'react'

function Button({ children = 'Click me', onClick, className = '' }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700 ${className}`.trim()}
    >
      {children}
    </button>
  )
}

export default Button
