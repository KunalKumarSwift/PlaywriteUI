import { WebSocketServer } from 'ws'
import type { BrowserWindow } from 'electron'

let wss: WebSocketServer | null = null

export function startLocalServer(mainWindow: BrowserWindow): void {
  try {
    wss = new WebSocketServer({ port: 4000 })

    wss.on('connection', (ws) => {
      console.log('Client connected to local WS server')

      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message.toString())
          if (data.type === 'selector' && data.selector) {
            console.log('Received selector:', data.selector)
            mainWindow.webContents.send('selector:picked', data.selector)
          } else if (data.type === 'addStep' && data.actionId) {
            console.log('Received addStep:', data.actionId)
            mainWindow.webContents.send('workflow:add-step', data)
          }
        } catch (e) {
          console.error('Failed to parse WS message', e)
        }
      })

      ws.on('close', () => {
        console.log('Client disconnected from local WS server')
      })
    })

    console.log('Local WebSocket server running on port 4000')
  } catch (error) {
    console.error('Failed to start WebSocket server:', error)
  }
}

export function stopLocalServer(): void {
  if (wss) {
    wss.close()
    wss = null
  }
}
