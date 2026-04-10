import React from 'react'
import { useConfigStore } from '../../stores/configStore'

interface Props {
  onInsert: (varName: string) => void
}

export function VarBadgeList({ onInsert }: Props) {
  const vars = useConfigStore((s) => s.vars)
  const entries = Object.entries(vars)

  if (entries.length === 0) return null

  return (
    <div className="mt-3">
      <p className="text-xs text-zinc-500 mb-1.5">Available variables — click to insert</p>
      <div className="flex flex-wrap gap-1">
        {entries.map(([key, value]) => (
          <button
            key={key}
            onClick={() => onInsert(`{{${key}}}`)}
            title={value}
            className="px-2 py-0.5 rounded-full bg-zinc-800 border border-zinc-600 text-xs text-blue-400 hover:bg-zinc-700 hover:border-zinc-500 transition-colors font-mono"
          >
            {`{{${key}}}`}
          </button>
        ))}
      </div>
    </div>
  )
}
