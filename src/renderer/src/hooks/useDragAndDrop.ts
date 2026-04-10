import { useState } from 'react'
import {
  DragEndEvent,
  DragStartEvent,
  DragOverEvent,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { useWorkflowStore } from '../stores/workflowStore'
import type { ActionId } from '../types/workflow'

export const PALETTE_DRAG_TYPE = 'palette-item'
export const CANVAS_DRAG_TYPE = 'canvas-node'

export interface ActiveDragData {
  type: typeof PALETTE_DRAG_TYPE | typeof CANVAS_DRAG_TYPE
  actionId?: ActionId
  instanceId?: string
  index?: number
}

export function useDragAndDrop() {
  const [activeDrag, setActiveDrag] = useState<ActiveDragData | null>(null)
  const { addNode, moveNode, workflow } = useWorkflowStore()

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  )

  const onDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current as ActiveDragData
    setActiveDrag(data)
  }

  const onDragOver = (_event: DragOverEvent) => {
    // handled in onDragEnd
  }

  const onDragEnd = (event: DragEndEvent) => {
    setActiveDrag(null)
    const { active, over } = event
    if (!over) return

    const activeData = active.data.current as ActiveDragData
    const overId = String(over.id)

    if (activeData.type === PALETTE_DRAG_TYPE && activeData.actionId) {
      // Dropping a palette item onto canvas
      if (overId === 'canvas-droppable' || over.data.current?.type === CANVAS_DRAG_TYPE) {
        let insertAt: number | undefined
        if (over.data.current?.type === CANVAS_DRAG_TYPE) {
          insertAt = workflow.nodes.findIndex((n) => n.instanceId === over.data.current?.instanceId)
          if (insertAt >= 0) insertAt = insertAt + 1
        }
        addNode(activeData.actionId, insertAt === undefined || insertAt < 0 ? undefined : insertAt)
      }
      return
    }

    if (activeData.type === CANVAS_DRAG_TYPE && activeData.instanceId) {
      // Reordering within canvas
      const fromIndex = workflow.nodes.findIndex((n) => n.instanceId === activeData.instanceId)
      const toIndex = workflow.nodes.findIndex((n) => n.instanceId === overId)
      if (fromIndex >= 0 && toIndex >= 0 && fromIndex !== toIndex) {
        moveNode(fromIndex, toIndex)
      }
    }
  }

  return { sensors, activeDrag, onDragStart, onDragOver, onDragEnd }
}

export { arrayMove }
