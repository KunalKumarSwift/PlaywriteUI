import { ipcMain, dialog, BrowserWindow, app } from 'electron'
import { spawn } from 'child_process'
import { writeFileSync, mkdirSync } from 'fs'
import { join } from 'path'
import { tmpdir } from 'os'
import { readWorkflow, writeWorkflow, writeScript, parseConfigFile } from './file-system'
import type { Workflow } from '../shared/workflow'

export function registerIpcHandlers(mainWindow: BrowserWindow): void {
  // Open workflow JSON
  ipcMain.handle('workflow:open', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Open Workflow',
      filters: [{ name: 'Workflow', extensions: ['json'] }],
      properties: ['openFile']
    })
    if (result.canceled || result.filePaths.length === 0) return null
    const filePath = result.filePaths[0]
    const workflow = readWorkflow(filePath)
    return { workflow, filePath }
  })

  // Save workflow JSON
  ipcMain.handle(
    'workflow:save',
    async (_event, payload: { workflow: Workflow; filePath?: string }) => {
      let filePath = payload.filePath
      if (!filePath) {
        const result = await dialog.showSaveDialog(mainWindow, {
          title: 'Save Workflow',
          defaultPath: `${payload.workflow.name.replace(/\s+/g, '-').toLowerCase()}.json`,
          filters: [{ name: 'Workflow', extensions: ['json'] }]
        })
        if (result.canceled || !result.filePath) return null
        filePath = result.filePath
      }
      writeWorkflow(filePath, payload.workflow)
      return { filePath }
    }
  )

  // Export generated Playwright script
  ipcMain.handle(
    'script:export',
    async (_event, payload: { script: string; suggestedName: string }) => {
      const result = await dialog.showSaveDialog(mainWindow, {
        title: 'Export Playwright Script',
        defaultPath: payload.suggestedName,
        filters: [
          { name: 'TypeScript', extensions: ['ts'] },
          { name: 'JavaScript', extensions: ['js'] }
        ]
      })
      if (result.canceled || !result.filePath) return null
      writeScript(result.filePath, payload.script)
      return { filePath: result.filePath }
    }
  )

  // Import config file (JSON / YAML / .env)
  ipcMain.handle('config:import', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      title: 'Import Config File',
      filters: [
        { name: 'Config Files', extensions: ['json', 'yaml', 'yml', 'env'] },
        { name: 'All Files', extensions: ['*'] }
      ],
      properties: ['openFile']
    })
    if (result.canceled || result.filePaths.length === 0) return null
    return parseConfigFile(result.filePaths[0])
  })

  // Run the generated script
  ipcMain.handle('script:run', async (_event, payload: { script: string; timeout: number }) => {
    const tmpDir = join(tmpdir(), 'playwright-ui-runs')
    try {
      mkdirSync(tmpDir, { recursive: true })
    } catch {
      /* exists */
    }

    const scriptName = `run-${Date.now()}.spec.ts`
    const scriptPath = join(tmpDir, scriptName)
    writeFileSync(scriptPath, payload.script, 'utf-8')

    const npx = process.platform === 'win32' ? 'npx.cmd' : 'npx'

    const projectRoot = app.getAppPath()

    return new Promise<{ exitCode: number }>((resolve) => {
      const child = spawn(
        npx,
        [
          'playwright',
          'test',
          '-c',
          tmpDir,
          scriptName,
          '--headed'
        ],
        {
          env: {
            ...process.env,
            NODE_PATH: join(projectRoot, 'node_modules')
          },
          cwd: projectRoot
        }
      )

      child.stdout.on('data', (data: Buffer) => {
        mainWindow.webContents.send('script:output', { text: data.toString(), stream: 'stdout' })
      })

      child.stderr.on('data', (data: Buffer) => {
        mainWindow.webContents.send('script:output', { text: data.toString(), stream: 'stderr' })
      })

      child.on('close', (code) => {
        const exitCode = code ?? 0
        mainWindow.webContents.send('script:done', { exitCode })
        resolve({ exitCode })
      })

      child.on('error', (err) => {
        mainWindow.webContents.send('script:output', {
          text: `Error starting process: ${err.message}\n`,
          stream: 'stderr'
        })
        mainWindow.webContents.send('script:done', { exitCode: 1 })
        resolve({ exitCode: 1 })
      })
    })
  })
}
