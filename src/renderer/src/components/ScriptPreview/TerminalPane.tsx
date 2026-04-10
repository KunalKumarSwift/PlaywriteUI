import React, { useEffect, useRef } from 'react'
import { X, Trash2 } from 'lucide-react'
import { useUIStore } from '../../stores/uiStore'

export function TerminalPane() {
  const { terminalLines, clearTerminal, toggleTerminal, isRunning, lastExitCode } = useUIStore()
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [terminalLines])

  return (
    <div className="flex flex-col h-full bg-zinc-950">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border-b border-zinc-700 shrink-0">
        <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider flex-1">Terminal</span>

        {lastExitCode !== null && (
          <span
            className={[
              'text-xs px-1.5 py-0.5 rounded font-mono',
              lastExitCode === 0
                ? 'bg-emerald-900/60 text-emerald-400'
                : 'bg-red-900/60 text-red-400'
            ].join(' ')}
          >
            exit {lastExitCode}
          </span>
        )}

        {isRunning && (
          <span className="flex items-center gap-1 text-xs text-amber-400">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            Running
          </span>
        )}

        <button
          onClick={clearTerminal}
          className="text-zinc-600 hover:text-zinc-400 p-1 rounded"
          title="Clear terminal"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={toggleTerminal}
          className="text-zinc-600 hover:text-zinc-400 p-1 rounded"
          title="Close terminal"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Output */}
      <div className="flex-1 overflow-y-auto p-3 font-mono text-xs">
        {terminalLines.length === 0 ? (
          <span className="text-zinc-700">Run a workflow to see output here.</span>
        ) : (
          terminalLines.map((line, i) => (
            <span
              key={i}
              className={
                line.stream === 'stderr'
                  ? 'text-red-400'
                  : line.stream === 'system'
                    ? 'text-blue-400'
                    : 'text-zinc-300'
              }
              style={{ whiteSpace: 'pre-wrap' }}
            >
              {line.text}
            </span>
          ))
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
