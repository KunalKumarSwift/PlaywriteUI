import React from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { MousePointerClick } from 'lucide-react'
import { useWorkflowStore } from '../../stores/workflowStore'
import { ActionNode } from './ActionNode'

export function WorkflowCanvas() {
  const { workflow, selectedNodeId, selectNode } = useWorkflowStore()
  const nodes = workflow.nodes

  const { setNodeRef, isOver } = useDroppable({ id: 'canvas-droppable' })

  return (
    <main
      className="flex-1 flex flex-col bg-zinc-950 overflow-hidden"
      onClick={() => selectNode(null)}
    >
      {/* Canvas header */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-zinc-800 shrink-0">
        <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Workflow</h2>
        <span className="text-xs text-zinc-600">{nodes.length} step{nodes.length !== 1 ? 's' : ''}</span>
      </div>

      {/* Sortable drop zone */}
      <div
        ref={setNodeRef}
        className={[
          'flex-1 overflow-y-auto p-4',
          isOver ? 'bg-blue-950/20' : ''
        ].join(' ')}
      >
        <SortableContext
          items={nodes.map((n) => n.instanceId)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-2 min-h-full">
            {nodes.length === 0 ? (
              <EmptyCanvas />
            ) : (
              nodes.map((node, index) => (
                <ActionNode
                  key={node.instanceId}
                  node={node}
                  index={index}
                  isSelected={selectedNodeId === node.instanceId}
                />
              ))
            )}

            {/* Bottom drop target when canvas has items */}
            {nodes.length > 0 && isOver && (
              <div className="h-1 rounded-full bg-blue-500 opacity-60 animate-pulse mx-2" />
            )}
          </div>
        </SortableContext>
      </div>
    </main>
  )
}

function EmptyCanvas() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center py-24 text-center pointer-events-none select-none">
      <div className="w-16 h-16 rounded-2xl bg-zinc-800 flex items-center justify-center mb-4">
        <MousePointerClick className="w-8 h-8 text-zinc-600" />
      </div>
      <p className="text-sm font-medium text-zinc-500">Drop actions here</p>
      <p className="text-xs text-zinc-700 mt-1">Drag from the palette on the left</p>
    </div>
  )
}
