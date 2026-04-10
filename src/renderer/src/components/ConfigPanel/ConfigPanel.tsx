import React from 'react'
import { Settings } from 'lucide-react'
import { useWorkflowStore } from '../../stores/workflowStore'
import { getAction } from '../../actions/registry'
import { ParamField } from './ParamField'
import { VarBadgeList } from './VarBadgeList'

export function ConfigPanel() {
  const { workflow, selectedNodeId, updateNodeParam, updateNodeLabel, setNodeComment } =
    useWorkflowStore()

  const selectedNode = workflow.nodes.find((n) => n.instanceId === selectedNodeId)

  if (!selectedNode) {
    return (
      <aside className="w-60 shrink-0 bg-zinc-900 border-l border-zinc-700 flex flex-col items-center justify-center text-center p-6">
        <Settings className="w-8 h-8 text-zinc-700 mb-3" />
        <p className="text-sm text-zinc-600 font-medium">No step selected</p>
        <p className="text-xs text-zinc-700 mt-1">Click a step in the canvas to configure it</p>
      </aside>
    )
  }

  const def = getAction(selectedNode.actionId)

  // Handle variable insertion into the currently focused field — we track it via a ref map
  const handleInsertVar = (varToken: string) => {
    // Insert into the first text param as a convenience, or could track focus
    const firstTextParam = def.params.find((p) => p.type !== 'number')
    if (firstTextParam) {
      const existing = selectedNode.params[firstTextParam.name] ?? ''
      updateNodeParam(selectedNode.instanceId, firstTextParam.name, existing + varToken)
    }
  }

  return (
    <aside className="w-60 shrink-0 bg-zinc-900 border-l border-zinc-700 flex flex-col overflow-hidden">
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-zinc-700 shrink-0">
        <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Configure Step</h2>
        <p className="text-xs text-zinc-600 mt-0.5 truncate">{selectedNode.label}</p>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {/* Label */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Step Label</label>
          <input
            type="text"
            value={selectedNode.label}
            onChange={(e) => updateNodeLabel(selectedNode.instanceId, e.target.value)}
            className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1.5 text-sm text-zinc-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* Params */}
        {def.params.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">Parameters</p>
            {def.params.map((param) => (
              <ParamField
                key={param.name}
                param={param}
                value={selectedNode.params[param.name] ?? param.defaultValue ?? ''}
                onChange={(val) => updateNodeParam(selectedNode.instanceId, param.name, val)}
              />
            ))}
          </div>
        )}

        {/* No-param note */}
        {def.params.length === 0 && (
          <p className="text-xs text-zinc-600 italic">This action has no parameters.</p>
        )}

        {/* Comment */}
        <div>
          <label className="block text-xs text-zinc-400 mb-1">Comment (optional)</label>
          <input
            type="text"
            value={selectedNode.comment ?? ''}
            onChange={(e) => setNodeComment(selectedNode.instanceId, e.target.value)}
            placeholder="Add a note…"
            className="w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        {/* Variable badges */}
        <VarBadgeList onInsert={handleInsertVar} />
      </div>
    </aside>
  )
}
