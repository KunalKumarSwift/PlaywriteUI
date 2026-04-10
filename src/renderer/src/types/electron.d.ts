import type { Workflow } from './workflow'

export interface ElectronAPI {
  openWorkflow: () => Promise<{ workflow: Workflow; filePath: string } | null>
  saveWorkflow: (workflow: Workflow, filePath?: string) => Promise<{ filePath: string } | null>
  exportScript: (script: string, suggestedName: string) => Promise<{ filePath: string } | null>
  importConfig: () => Promise<{
    vars: Record<string, string>
    format: 'json' | 'yaml' | 'env'
    source: string
  } | null>
  runScript: (script: string, timeout: number) => Promise<{ exitCode: number }>
  onScriptOutput: (callback: (data: { text: string; stream: 'stdout' | 'stderr' }) => void) => () => void
  onScriptDone: (callback: (data: { exitCode: number }) => void) => () => void
  onSelectorPicked: (callback: (selector: string) => void) => () => void
  onAddStep: (callback: (data: { actionId: string; params: Record<string, string> }) => void) => () => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}
