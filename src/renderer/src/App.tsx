import React from 'react'
import {
  DndContext,
  pointerWithin,
  closestCenter
} from '@dnd-kit/core'
import { TopBar } from './components/TopBar/TopBar'
import { ActionPalette } from './components/ActionPalette/ActionPalette'
import { WorkflowCanvas } from './components/WorkflowCanvas/WorkflowCanvas'
import { ConfigPanel } from './components/ConfigPanel/ConfigPanel'
import { ScriptPreview } from './components/ScriptPreview/ScriptPreview'
import { TerminalPane } from './components/ScriptPreview/TerminalPane'
import { CanvasDropOverlay } from './components/WorkflowCanvas/CanvasDropOverlay'
import { useDragAndDrop } from './hooks/useDragAndDrop'
import { useUIStore } from './stores/uiStore'

import { useWorkflowStore } from './stores/workflowStore'
import type { ActionId } from './types/workflow'

function collisionDetection(args: Parameters<typeof pointerWithin>[0]) {
  const pointerCollisions = pointerWithin(args)
  return pointerCollisions.length > 0 ? pointerCollisions : closestCenter(args)
}

export default function App() {
  const { sensors, activeDrag, onDragStart, onDragOver, onDragEnd } = useDragAndDrop()
  const { terminalOpen, toggleTerminal } = useUIStore()
  const { addNode } = useWorkflowStore()

  React.useEffect(() => {
    if (!window.electronAPI) return
    const unsub = window.electronAPI.onAddStep(({ actionId, params }) => {
      addNode(actionId as ActionId, undefined, params)
    })
    return () => unsub()
  }, [addNode])

  return (
    <div className="flex flex-col h-screen bg-zinc-950 text-zinc-100 overflow-hidden">
      <TopBar />

      <DndContext
        sensors={sensors}
        collisionDetection={collisionDetection}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDragEnd={onDragEnd}
      >
        {/* Main 3-panel area */}
        <div className="flex flex-1 overflow-hidden">
          <ActionPalette />
          <WorkflowCanvas />
          <ConfigPanel />
        </div>

        <CanvasDropOverlay activeDrag={activeDrag} />
      </DndContext>

      {/* Bottom pane: Script Preview + optional Terminal */}
      <div
        className="flex border-t border-zinc-700 bg-zinc-900"
        style={{ height: terminalOpen ? '280px' : '220px' }}
      >
        <div className={terminalOpen ? 'flex-1 border-r border-zinc-700 min-w-0' : 'flex-1 min-w-0'}>
          <ScriptPreview />
        </div>

        {terminalOpen && (
          <div className="w-80 shrink-0">
            <TerminalPane />
          </div>
        )}

        {!terminalOpen && (
          <button
            onClick={toggleTerminal}
            className="w-8 shrink-0 flex items-center justify-center text-xs text-zinc-600 hover:text-zinc-400 hover:bg-zinc-800 border-l border-zinc-700 transition-colors writing-mode-vertical"
            title="Open terminal"
          >
            <span style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}>Terminal</span>
          </button>
        )}
      </div>
    </div>
  )
}
