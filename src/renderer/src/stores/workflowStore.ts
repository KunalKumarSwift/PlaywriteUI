import { create } from 'zustand'
import { nanoid } from 'nanoid'
import type { Workflow, WorkflowNode, ActionId } from '../types/workflow'
import { getAction } from '../actions/registry'

interface WorkflowState {
  workflow: Workflow
  selectedNodeId: string | null
  savedFilePath: string | null

  // Actions
  setWorkflowName: (name: string) => void
  addNode: (actionId: ActionId, atIndex?: number, initialParams?: Record<string, string>) => void
  removeNode: (instanceId: string) => void
  moveNode: (fromIndex: number, toIndex: number) => void
  updateNodeParam: (instanceId: string, paramName: string, value: string) => void
  updateNodeLabel: (instanceId: string, label: string) => void
  toggleNodeEnabled: (instanceId: string) => void
  setNodeComment: (instanceId: string, comment: string) => void
  selectNode: (instanceId: string | null) => void
  loadWorkflow: (workflow: Workflow, filePath: string) => void
  newWorkflow: () => void
  setSavedFilePath: (path: string) => void
  setBrowserType: (type: 'chromium' | 'firefox' | 'webkit') => void
  setHeadless: (headless: boolean) => void
  setWorkflowTimeout: (ms: number) => void
  setBaseURL: (url: string) => void
}

function createDefaultWorkflow(): Workflow {
  return {
    id: nanoid(),
    name: 'Untitled Workflow',
    nodes: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    browserType: 'chromium',
    headless: false,
    timeout: 30000
  }
}

export const useWorkflowStore = create<WorkflowState>((set) => ({
  workflow: createDefaultWorkflow(),
  selectedNodeId: null,
  savedFilePath: null,

  setWorkflowName: (name) =>
    set((s) => ({
      workflow: { ...s.workflow, name, updatedAt: new Date().toISOString() }
    })),

  addNode: (actionId, atIndex, initialParams) => {
    const def = getAction(actionId)
    const defaults: Record<string, string> = {}
    def.params.forEach((p) => {
      if (p.defaultValue !== undefined) defaults[p.name] = p.defaultValue
    })
    const node: WorkflowNode = {
      instanceId: nanoid(),
      actionId,
      label: def.label,
      params: { ...defaults, ...initialParams },
      enabled: true
    }
    set((s) => {
      const nodes = [...s.workflow.nodes]
      if (atIndex !== undefined) {
        nodes.splice(atIndex, 0, node)
      } else {
        nodes.push(node)
      }
      return {
        workflow: { ...s.workflow, nodes, updatedAt: new Date().toISOString() },
        selectedNodeId: node.instanceId
      }
    })
  },

  removeNode: (instanceId) =>
    set((s) => ({
      workflow: {
        ...s.workflow,
        nodes: s.workflow.nodes.filter((n) => n.instanceId !== instanceId),
        updatedAt: new Date().toISOString()
      },
      selectedNodeId: s.selectedNodeId === instanceId ? null : s.selectedNodeId
    })),

  moveNode: (fromIndex, toIndex) =>
    set((s) => {
      const nodes = [...s.workflow.nodes]
      const [moved] = nodes.splice(fromIndex, 1)
      nodes.splice(toIndex, 0, moved)
      return {
        workflow: { ...s.workflow, nodes, updatedAt: new Date().toISOString() }
      }
    }),

  updateNodeParam: (instanceId, paramName, value) =>
    set((s) => ({
      workflow: {
        ...s.workflow,
        nodes: s.workflow.nodes.map((n) =>
          n.instanceId === instanceId
            ? { ...n, params: { ...n.params, [paramName]: value } }
            : n
        ),
        updatedAt: new Date().toISOString()
      }
    })),

  updateNodeLabel: (instanceId, label) =>
    set((s) => ({
      workflow: {
        ...s.workflow,
        nodes: s.workflow.nodes.map((n) =>
          n.instanceId === instanceId ? { ...n, label } : n
        ),
        updatedAt: new Date().toISOString()
      }
    })),

  toggleNodeEnabled: (instanceId) =>
    set((s) => ({
      workflow: {
        ...s.workflow,
        nodes: s.workflow.nodes.map((n) =>
          n.instanceId === instanceId ? { ...n, enabled: !n.enabled } : n
        ),
        updatedAt: new Date().toISOString()
      }
    })),

  setNodeComment: (instanceId, comment) =>
    set((s) => ({
      workflow: {
        ...s.workflow,
        nodes: s.workflow.nodes.map((n) =>
          n.instanceId === instanceId ? { ...n, comment } : n
        ),
        updatedAt: new Date().toISOString()
      }
    })),

  selectNode: (instanceId) => set({ selectedNodeId: instanceId }),

  loadWorkflow: (workflow, filePath) =>
    set({ workflow, selectedNodeId: null, savedFilePath: filePath }),

  newWorkflow: () =>
    set({ workflow: createDefaultWorkflow(), selectedNodeId: null, savedFilePath: null }),

  setSavedFilePath: (path) => set({ savedFilePath: path }),

  setBrowserType: (browserType) =>
    set((s) => ({
      workflow: { ...s.workflow, browserType, updatedAt: new Date().toISOString() }
    })),

  setHeadless: (headless) =>
    set((s) => ({
      workflow: { ...s.workflow, headless, updatedAt: new Date().toISOString() }
    })),

  setWorkflowTimeout: (timeout) =>
    set((s) => ({
      workflow: { ...s.workflow, timeout, updatedAt: new Date().toISOString() }
    })),

  setBaseURL: (baseURL) =>
    set((s) => ({
      workflow: { ...s.workflow, baseURL, updatedAt: new Date().toISOString() }
    }))
}))
