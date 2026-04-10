export type ActionCategory = 'navigation' | 'interactions' | 'assertions' | 'utilities'

export type ActionId =
  | 'goto'
  | 'reload'
  | 'goBack'
  | 'goForward'
  | 'click'
  | 'fill'
  | 'select'
  | 'hover'
  | 'pressKey'
  | 'expectText'
  | 'expectVisible'
  | 'expectURL'
  | 'screenshot'
  | 'wait'
  | 'evaluateJS'

export type ParamType = 'string' | 'selector' | 'url' | 'number' | 'code' | 'key'

export interface ParamDefinition {
  name: string
  label: string
  type: ParamType
  required: boolean
  placeholder?: string
  defaultValue?: string
}

export interface ActionDefinition {
  id: ActionId
  label: string
  category: ActionCategory
  description: string
  icon: string
  params: ParamDefinition[]
  color: string
}

export interface WorkflowNode {
  instanceId: string
  actionId: ActionId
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
