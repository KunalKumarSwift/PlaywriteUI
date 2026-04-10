import { useCallback } from 'react'
import { useWorkflowStore } from '../stores/workflowStore'
import { useConfigStore } from '../stores/configStore'
import { useUIStore } from '../stores/uiStore'

export function useIPC() {
  const { loadWorkflow, workflow, savedFilePath, setSavedFilePath, newWorkflow } = useWorkflowStore()
  const { setConfig } = useConfigStore()
  const { setRunning, appendTerminalLine, clearTerminal, openTerminal, setExitCode } = useUIStore()

  const openWorkflowFile = useCallback(async () => {
    const result = await window.electronAPI.openWorkflow()
    if (result) {
      loadWorkflow(result.workflow, result.filePath)
    }
  }, [loadWorkflow])

  const saveWorkflowFile = useCallback(
    async (saveAs = false) => {
      const result = await window.electronAPI.saveWorkflow(
        workflow,
        saveAs ? undefined : (savedFilePath ?? undefined)
      )
      if (result) {
        setSavedFilePath(result.filePath)
      }
    },
    [workflow, savedFilePath, setSavedFilePath]
  )

  const exportScript = useCallback(
    async (script: string) => {
      const name = `${workflow.name.replace(/\s+/g, '-').toLowerCase()}.ts`
      await window.electronAPI.exportScript(script, name)
    },
    [workflow.name]
  )

  const importConfig = useCallback(async () => {
    const result = await window.electronAPI.importConfig()
    if (result) {
      setConfig(result.vars, result.source, result.format)
    }
  }, [setConfig])

  const runScript = useCallback(
    async (script: string) => {
      clearTerminal()
      openTerminal()
      setRunning(true)
      appendTerminalLine(`▶ Running: ${workflow.name}\n`, 'system')

      const removeOutput = window.electronAPI.onScriptOutput((data) => {
        appendTerminalLine(data.text, data.stream)
      })

      const removeDone = window.electronAPI.onScriptDone((data) => {
        setExitCode(data.exitCode)
        setRunning(false)
        appendTerminalLine(
          `\n${data.exitCode === 0 ? '✓ Completed successfully' : `✗ Exited with code ${data.exitCode}`}\n`,
          'system'
        )
        removeOutput()
        removeDone()
      })

      try {
        await window.electronAPI.runScript(script, workflow.timeout)
      } catch (err) {
        appendTerminalLine(`Error: ${String(err)}\n`, 'stderr')
        setRunning(false)
        removeOutput()
        removeDone()
      }
    },
    [workflow, clearTerminal, openTerminal, setRunning, appendTerminalLine, setExitCode]
  )

  const createNewWorkflow = useCallback(() => {
    newWorkflow()
  }, [newWorkflow])

  return {
    openWorkflowFile,
    saveWorkflowFile,
    exportScript,
    importConfig,
    runScript,
    createNewWorkflow
  }
}
