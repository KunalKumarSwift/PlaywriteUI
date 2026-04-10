import React from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import * as Icons from 'lucide-react'
import { GripVertical, Trash2, EyeOff, Eye } from 'lucide-react'
import type { WorkflowNode } from '../../types/workflow'
import { getAction } from '../../actions/registry'
import { useWorkflowStore } from '../../stores/workflowStore'
import { CANVAS_DRAG_TYPE } from '../../hooks/useDragAndDrop'

const CATEGORY_ACCENT: Record<string, string> = {
  navigation: 'border-l-blue-500 bg-blue-950/30',
  interactions: 'border-l-emerald-500 bg-emerald-950/30',
  assertions: 'border-l-amber-500 bg-amber-950/30',
  utilities: 'border-l-violet-500 bg-violet-950/30'
}

const CATEGORY_ICON_COLOR: Record<string, string> = {
  navigation: 'text-blue-400',
  interactions: 'text-emerald-400',
  assertions: 'text-amber-400',
  utilities: 'text-violet-400'
}

interface Props {
  node: WorkflowNode
  index: number
  isSelected: boolean
}

export function ActionNode({ node, index, isSelected }: Props) {
  const def = getAction(node.actionId)
  const { selectNode, removeNode, toggleNodeEnabled } = useWorkflowStore()

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: node.instanceId,
    data: {
      type: CANVAS_DRAG_TYPE,
      instanceId: node.instanceId,
      index
    }
  })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const IconComp = (Icons as any)[def.icon] as React.FC<{ className?: string }> | undefined

  const paramSummary = def.params
    .map((p) => node.params[p.name])
    .filter(Boolean)
    .join(', ')

  return (
    <div
      ref={setNodeRef}
      style={{
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1
      }}
      onClick={(e) => {
        e.stopPropagation()
        selectNode(node.instanceId)
      }}
      className={[
        'flex items-center gap-2 p-2.5 rounded border border-zinc-700 border-l-2 cursor-pointer',
        'transition-colors group',
        CATEGORY_ACCENT[def.category],
        isSelected ? 'ring-1 ring-blue-500 border-zinc-600' : 'hover:border-zinc-600',
        !node.enabled && 'opacity-40'
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Step number */}
      <span className="w-5 text-center text-xs text-zinc-600 font-mono shrink-0">{index + 1}</span>

      {/* Drag handle */}
      <button
        {...listeners}
        {...attributes}
        onClick={(e) => e.stopPropagation()}
        className="text-zinc-700 hover:text-zinc-400 cursor-grab active:cursor-grabbing shrink-0"
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* Icon */}
      {IconComp && (
        <IconComp className={['w-4 h-4 shrink-0', CATEGORY_ICON_COLOR[def.category]].join(' ')} />
      )}

      {/* Label + params */}
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-zinc-200 truncate">{node.label}</div>
        {paramSummary && (
          <div className="text-xs text-zinc-500 truncate mt-0.5" title={paramSummary}>
            {paramSummary}
          </div>
        )}
      </div>

      {/* Actions (visible on hover or selected) */}
      <div
        className={[
          'flex items-center gap-1 shrink-0 transition-opacity',
          isSelected ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
        ].join(' ')}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={() => toggleNodeEnabled(node.instanceId)}
          className="p-1 rounded text-zinc-500 hover:text-zinc-300 hover:bg-zinc-700"
          title={node.enabled ? 'Disable step' : 'Enable step'}
        >
          {node.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        </button>
        <button
          onClick={() => removeNode(node.instanceId)}
          className="p-1 rounded text-zinc-500 hover:text-red-400 hover:bg-zinc-700"
          title="Remove step"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
