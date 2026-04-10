import { useMemo } from 'react'
import { useWorkflowStore } from '../stores/workflowStore'
import { useConfigStore } from '../stores/configStore'
import { generateScript } from '../generators/playwrightGenerator'

export function useScriptGen(): string {
  const workflow = useWorkflowStore((s) => s.workflow)
  const vars = useConfigStore((s) => s.vars)

  return useMemo(() => generateScript(workflow, vars), [workflow, vars])
}
