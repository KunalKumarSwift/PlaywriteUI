import React from 'react'
import { FolderOpen } from 'lucide-react'
import { CATEGORY_ORDER, CATEGORY_LABELS, getActionsByCategory } from '../../actions/registry'
import { PaletteGroup } from './PaletteGroup'
import { Button } from '../shared/Button'
import { useIPC } from '../../hooks/useIPC'
import { useConfigStore } from '../../stores/configStore'

export function ActionPalette() {
  const { importConfig } = useIPC()
  const { vars, source } = useConfigStore()
  const varCount = Object.keys(vars).length

  return (
    <aside className="flex flex-col bg-zinc-900 border-r border-zinc-700 w-52 shrink-0 overflow-hidden">
      {/* Header */}
      <div className="px-3 py-2.5 border-b border-zinc-700">
        <h2 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Actions</h2>
        <p className="text-xs text-zinc-600 mt-0.5">Drag onto canvas</p>
      </div>

      {/* Action groups */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {CATEGORY_ORDER.map((cat) => (
          <PaletteGroup
            key={cat}
            category={cat}
            label={CATEGORY_LABELS[cat]}
            actions={getActionsByCategory(cat)}
          />
        ))}
      </div>

      {/* Config import section */}
      <div className="border-t border-zinc-700 p-2 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-zinc-500 font-medium">Config</span>
          {varCount > 0 && (
            <span className="text-xs bg-blue-900 text-blue-300 px-1.5 py-0.5 rounded-full">
              {varCount} vars
            </span>
          )}
        </div>

        {source && (
          <p className="text-xs text-zinc-600 truncate" title={source}>
            {source.split(/[/\\]/).pop()}
          </p>
        )}

        <Button
          variant="secondary"
          size="sm"
          className="w-full justify-center"
          onClick={importConfig}
          icon={<FolderOpen className="w-3.5 h-3.5" />}
        >
          {source ? 'Re-import' : 'Import Config'}
        </Button>
      </div>
    </aside>
  )
}
