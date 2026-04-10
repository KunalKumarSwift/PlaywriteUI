import React from 'react'
import { DragOverlay } from '@dnd-kit/core'
import * as Icons from 'lucide-react'
import type { ActiveDragData } from '../../hooks/useDragAndDrop'
import { ACTION_REGISTRY } from '../../actions/registry'
import type { ActionId } from '../../types/workflow'

const CATEGORY_COLORS: Record<string, string> = {
  navigation: 'bg-blue-900 border-blue-600 text-blue-300',
  interactions: 'bg-emerald-900 border-emerald-600 text-emerald-300',
  assertions: 'bg-amber-900 border-amber-600 text-amber-300',
  utilities: 'bg-violet-900 border-violet-600 text-violet-300'
}

interface Props {
  activeDrag: ActiveDragData | null
}

export function CanvasDropOverlay({ activeDrag }: Props) {
  if (!activeDrag) return null

  let label = ''
  let category = 'navigation'
  let iconName = 'Zap'

  if (activeDrag.type === 'palette-item' && activeDrag.actionId) {
    const def = ACTION_REGISTRY.get(activeDrag.actionId as ActionId)
    if (def) {
      label = def.label
      category = def.category
      iconName = def.icon
    }
  } else if (activeDrag.type === 'canvas-node' && activeDrag.instanceId) {
    label = 'Moving step…'
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const IconComp = (Icons as any)[iconName] as React.FC<{ className?: string }> | undefined

  return (
    <DragOverlay dropAnimation={null}>
      <div
        className={[
          'flex items-center gap-2 px-3 py-2 rounded border text-sm font-medium',
          'shadow-xl rotate-1 cursor-grabbing pointer-events-none',
          CATEGORY_COLORS[category]
        ].join(' ')}
      >
        {IconComp && <IconComp className="w-4 h-4 shrink-0" />}
        {label}
      </div>
    </DragOverlay>
  )
}
