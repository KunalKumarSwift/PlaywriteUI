import { contextBridge, ipcRenderer } from 'electron'

// We use unknown here to avoid cross-boundary type imports
// Strong typing lives in src/renderer/src/types/electron.d.ts

contextBridge.exposeInMainWorld('electronAPI', {
  openWorkflow: () => ipcRenderer.invoke('workflow:open'),

  saveWorkflow: (workflow: unknown, filePath?: string) =>
    ipcRenderer.invoke('workflow:save', { workflow, filePath }),

  exportScript: (script: string, suggestedName: string) =>
    ipcRenderer.invoke('script:export', { script, suggestedName }),

  importConfig: () => ipcRenderer.invoke('config:import'),

  runScript: (script: string, timeout: number) =>
    ipcRenderer.invoke('script:run', { script, timeout }),

  onScriptOutput: (callback: (data: { text: string; stream: 'stdout' | 'stderr' }) => void) => {
    const handler = (_: Electron.IpcRendererEvent, data: { text: string; stream: 'stdout' | 'stderr' }): void =>
      callback(data)
    ipcRenderer.on('script:output', handler)
    return () => ipcRenderer.removeListener('script:output', handler)
  },

  onScriptDone: (callback: (data: { exitCode: number }) => void) => {
    const handler = (_: Electron.IpcRendererEvent, data: { exitCode: number }): void =>
      callback(data)
    ipcRenderer.on('script:done', handler)
    return () => ipcRenderer.removeListener('script:done', handler)
  },

  onSelectorPicked: (callback: (selector: string) => void) => {
    const handler = (_: Electron.IpcRendererEvent, selector: string): void =>
      callback(selector)
    ipcRenderer.on('selector:picked', handler)
    return () => ipcRenderer.removeListener('selector:picked', handler)
  },

  onAddStep: (callback: (data: { actionId: string; params: Record<string, string> }) => void) => {
    const handler = (_: Electron.IpcRendererEvent, data: { actionId: string; params: Record<string, string> }): void =>
      callback(data)
    ipcRenderer.on('workflow:add-step', handler)
    return () => ipcRenderer.removeListener('workflow:add-step', handler)
  }
})
