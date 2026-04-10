import React, { useState } from 'react'
import { ChevronDown, ChevronRight } from 'lucide-react'
import type { ActionDefinition, ActionCategory } from '../../types/workflow'
import { DraggablePaletteItem } from './DraggablePaletteItem'

const CATEGORY_COLORS: Record<ActionCategory, string> = {
  navigation: 'text-blue-400',
  interactions: 'text-emerald-400',
  assertions: 'text-amber-400',
  utilities: 'text-violet-400'
}

interface Props {
  category: ActionCategory
  label: string
  actions: ActionDefinition[]
}

export function PaletteGroup({ category, label, actions }: Props) {
  const [open, setOpen] = useState(true)

  return (
    <div>
      <button
        onClick={() => setOpen((o) => !o)}
        className={[
          'flex items-center gap-1.5 w-full px-2 py-1.5 text-xs font-semibold uppercase tracking-wider',
          'hover:bg-zinc-800 rounded transition-colors',
          CATEGORY_COLORS[category]
        ].join(' ')}
      >
        {open ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
        {label}
        <span className="ml-auto text-zinc-600 font-normal normal-case">{actions.length}</span>
      </button>

      {open && (
        <div className="flex flex-col gap-1 pl-2 pb-1">
          {actions.map((action) => (
            <DraggablePaletteItem key={action.id} action={action} />
          ))}
        </div>
      )}
    </div>
  )
}
