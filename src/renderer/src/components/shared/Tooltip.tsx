import React, { useState } from 'react'

interface TooltipProps {
  text: string
  children: React.ReactElement
  placement?: 'top' | 'bottom' | 'right'
}

export function Tooltip({ text, children, placement = 'top' }: TooltipProps) {
  const [visible, setVisible] = useState(false)

  const placementClasses = {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-1.5',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-1.5',
    right: 'left-full top-1/2 -translate-y-1/2 ml-1.5'
  }

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span
          className={[
            'absolute z-50 whitespace-nowrap rounded bg-zinc-800 border border-zinc-700',
            'px-2 py-1 text-xs text-zinc-200 pointer-events-none',
            placementClasses[placement]
          ].join(' ')}
        >
          {text}
        </span>
      )}
    </span>
  )
}
