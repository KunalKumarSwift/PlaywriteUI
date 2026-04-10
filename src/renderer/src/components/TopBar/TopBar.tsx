import React from 'react'
import {
  FilePlus,
  FolderOpen,
  Save,
  Download,
  Play,
  Square
} from 'lucide-react'
import { useWorkflowStore } from '../../stores/workflowStore'
import { useUIStore } from '../../stores/uiStore'
import { useIPC } from '../../hooks/useIPC'
import { useScriptGen } from '../../hooks/useScriptGen'
import { Button } from '../shared/Button'
import { Tooltip } from '../shared/Tooltip'

export function TopBar() {
  const { workflow, setWorkflowName, setBrowserType, setHeadless } = useWorkflowStore()
  const { isRunning } = useUIStore()
  const { openWorkflowFile, saveWorkflowFile, exportScript, runScript, createNewWorkflow } = useIPC()
  const script = useScriptGen()

  return (
    <header className="flex items-center gap-2 px-3 py-2 bg-zinc-900 border-b border-zinc-700 select-none shrink-0">
      {/* Logo */}
      <div className="flex items-center gap-1.5 mr-2">
        <div className="w-6 h-6 rounded bg-blue-600 flex items-center justify-center">
          <Play className="w-3.5 h-3.5 text-white fill-white" />
        </div>
        <span className="text-sm font-semibold text-zinc-100 hidden sm:block">PlaywrightUI</span>
      </div>

      {/* File operations */}
      <Tooltip text="New workflow">
        <Button variant="ghost" size="sm" onClick={createNewWorkflow} icon={<FilePlus className="w-3.5 h-3.5" />}>
          New
        </Button>
      </Tooltip>

      <Tooltip text="Open workflow">
        <Button variant="ghost" size="sm" onClick={openWorkflowFile} icon={<FolderOpen className="w-3.5 h-3.5" />}>
          Open
        </Button>
      </Tooltip>

      <Tooltip text="Save workflow (Ctrl+S)">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => saveWorkflowFile()}
          icon={<Save className="w-3.5 h-3.5" />}
        >
          Save
        </Button>
      </Tooltip>

      <div className="w-px h-5 bg-zinc-700 mx-1" />

      {/* Workflow name */}
      <input
        type="text"
        value={workflow.name}
        onChange={(e) => setWorkflowName(e.target.value)}
        className="flex-1 min-w-0 max-w-xs bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        placeholder="Workflow name"
      />

      <div className="flex-1" />

      {/* Browser config */}
      <div className="flex items-center gap-1.5">
        <select
          value={workflow.browserType}
          onChange={(e) => setBrowserType(e.target.value as 'chromium' | 'firefox' | 'webkit')}
          className="bg-zinc-800 border border-zinc-600 rounded px-2 py-1 text-xs text-zinc-300 focus:outline-none focus:ring-1 focus:ring-blue-500"
        >
          <option value="chromium">Chromium</option>
          <option value="firefox">Firefox</option>
          <option value="webkit">WebKit</option>
        </select>

        <label className="flex items-center gap-1 text-xs text-zinc-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={workflow.headless}
            onChange={(e) => setHeadless(e.target.checked)}
            className="accent-blue-500"
          />
          Headless
        </label>
      </div>

      <div className="w-px h-5 bg-zinc-700 mx-1" />

      {/* Export & Run */}
      <Tooltip text="Export Playwright script">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => exportScript(script)}
          icon={<Download className="w-3.5 h-3.5" />}
        >
          Export
        </Button>
      </Tooltip>

      <Button
        variant="primary"
        size="sm"
        onClick={isRunning ? undefined : () => runScript(script)}
        loading={isRunning}
        icon={isRunning ? <Square className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
        className="min-w-[70px]"
      >
        {isRunning ? 'Running' : 'Run'}
      </Button>
    </header>
  )
}
