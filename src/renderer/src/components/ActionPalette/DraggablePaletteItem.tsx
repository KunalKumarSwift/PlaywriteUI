import React from 'react'
import { useDraggable } from '@dnd-kit/core'
import { CSS } from '@dnd-kit/utilities'
import * as Icons from 'lucide-react'
import type { ActionDefinition } from '../../types/workflow'
import { PALETTE_DRAG_TYPE } from '../../hooks/useDragAndDrop'

interface Props {
  action: ActionDefinition
}

const COLOR_CLASSES: Record<string, string> = {
  navigation: 'text-blue-400 bg-blue-950 border-blue-800 hover:bg-blue-900',
  interactions: 'text-emerald-400 bg-emerald-950 border-emerald-800 hover:bg-emerald-900',
  assertions: 'text-amber-400 bg-amber-950 border-amber-800 hover:bg-amber-900',
  utilities: 'text-violet-400 bg-violet-950 border-violet-800 hover:bg-violet-900'
}

export function DraggablePaletteItem({ action }: Props) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `palette-${action.id}`,
    data: {
      type: PALETTE_DRAG_TYPE,
      actionId: action.id
    }
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const IconComp = (Icons as any)[action.icon] as React.FC<{ className?: string }> | undefined

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      title={action.description}
      className={[
        'flex items-center gap-2 px-2.5 py-1.5 rounded border cursor-grab active:cursor-grabbing',
        'text-xs font-medium transition-colors select-none',
        COLOR_CLASSES[action.category],
        isDragging ? 'opacity-30' : 'opacity-100'
      ].join(' ')}
      style={{ transform: CSS.Transform.toString(transform) }}
    >
      {IconComp && <IconComp className="w-3.5 h-3.5 shrink-0" />}
      <span className="truncate">{action.label}</span>
    </div>
  )
}
