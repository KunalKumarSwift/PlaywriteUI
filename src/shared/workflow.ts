// Shared workflow types used by both main and renderer processes

export interface WorkflowNode {
  instanceId: string
  actionId: string
  label: string
  params: Record<string, string>
  enabled: boolean
  comment?: string
}

export interface Workflow {
  id: string
  name: string
  nodes: WorkflowNode[]
  createdAt: string
  updatedAt: string
  browserType: 'chromium' | 'firefox' | 'webkit'
  headless: boolean
  timeout: number
  baseURL?: string
  viewport?: { width: number; height: number }
}
