# PlaywrightUI — Architecture

PlaywrightUI is a Postman-style desktop app for building browser automation workflows visually. Users drag and drop action blocks, configure parameters, and the app generates and runs valid Playwright TypeScript tests — no coding required.

---

## High-Level Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         User's Machine                              │
│                                                                     │
│   ┌──────────────────────────────────────────────────────────┐      │
│   │                  Electron Desktop App                    │      │
│   │                                                          │      │
│   │   ┌─────────────┐   IPC    ┌──────────────────────────┐ │      │
│   │   │ Main Process│◄────────►│  Renderer Process (React)│ │      │
│   │   │             │          │                          │ │      │
│   │   │  File I/O   │          │  Workflow Canvas (DnD)   │ │      │
│   │   │  Script Run │          │  Script Generator        │ │      │
│   │   │  WS Server  │          │  Monaco Preview          │ │      │
│   │   └──────┬──────┘          └──────────────────────────┘ │      │
│   │          │ WebSocket (port 4000)                         │      │
│   └──────────┼───────────────────────────────────────────────┘      │
│              │                                                      │
│   ┌──────────▼───────────────┐   ┌──────────────────────────────┐  │
│   │  Chrome Extension        │   │  Child Process               │  │
│   │  (Selector Picker)       │   │  npx playwright test ...     │  │
│   │                          │   │  (spawned when Run clicked)  │  │
│   │  background.js (WS)      │   └──────────────────────────────┘  │
│   │  content.js  (DOM pick)  │                                      │
│   └──────────────────────────┘                                      │
└─────────────────────────────────────────────────────────────────────┘
```

---

## Electron Process Model

Electron runs two separate OS processes. They cannot share memory directly and communicate via IPC.

### Main Process (`src/main/`)

The main process is a Node.js environment with full OS access. It is responsible for:

- **App lifecycle** — creating the `BrowserWindow`, handling `activate` / `window-all-closed`
- **IPC handlers** — registering all `ipcMain.handle()` channels that the renderer can invoke
- **File system** — reading/writing workflow JSON files and generated `.ts` scripts via native dialog boxes
- **Script runner** — spawning `npx playwright test` as a child process and streaming its stdout/stderr back to the renderer
- **WebSocket server** — running a local `ws` server on port `4000` that the Chrome extension connects to

**Startup sequence** (`src/main/index.ts`):
```
app.whenReady()
  → createWindow()         creates BrowserWindow with contextIsolation: true
  → registerIpcHandlers()  wires up all IPC channels
  → startLocalServer()     starts the WebSocket server on port 4000
```

**Shutdown** (`app.on('window-all-closed')`):
```
stopLocalServer()  closes WebSocket server
app.quit()
```

### Preload Script (`src/preload/index.ts`)

The preload script runs in a privileged context — it has access to both Node.js APIs (`ipcRenderer`) and the browser DOM. It acts as the **security boundary** between the main process and the renderer.

It uses `contextBridge.exposeInMainWorld('electronAPI', {...})` to expose a typed API onto `window.electronAPI`. The renderer never touches `ipcRenderer` directly.

```
Main Process          Preload              Renderer
     │                   │                    │
     │  ipcMain.handle() │                    │
     │◄──────────────────┤                    │
     │                   │  contextBridge     │
     │                   │  exposeInMainWorld │
     │                   ├───────────────────►│
     │                   │  window.electronAPI│
```

Exposed methods:

| Method | Direction | Description |
|---|---|---|
| `openWorkflow()` | invoke | Opens native file dialog → reads JSON → returns `Workflow` |
| `saveWorkflow(workflow, path?)` | invoke | Writes workflow JSON to disk (save dialog if no path) |
| `exportScript(script, name)` | invoke | Save dialog → writes `.ts` file |
| `importConfig()` | invoke | Opens file dialog → parses JSON/YAML/.env → returns variables |
| `runScript(script, timeout)` | invoke | Spawns `npx playwright test`, resolves when done |
| `onScriptOutput(cb)` | push | Streams stdout/stderr lines from the child process |
| `onScriptDone(cb)` | push | Fires with exit code when the child process exits |
| `onSelectorPicked(cb)` | push | Fires when extension sends a picked CSS selector |
| `onAddStep(cb)` | push | Fires when extension sends a full action to add to canvas |

### Renderer Process (`src/renderer/`)

A standard React + TypeScript single-page application loaded inside the `BrowserWindow`. It has no direct Node.js or file system access — everything goes through `window.electronAPI`.

The renderer is built with Vite and uses:
- **React** for the UI
- **@dnd-kit** for drag-and-drop
- **Zustand** for state management
- **Monaco Editor** for the read-only script preview
- **Tailwind CSS** for styling

---

## Renderer Architecture

### State Management — Three Zustand Stores

```
workflowStore        configStore          uiStore
─────────────        ───────────          ───────
workflow (nodes[])   vars {}              isRunning
selectedNodeId       source (file path)   terminalOpen
savedFilePath        format               terminalLines[]
                                          lastExitCode
```

- **`workflowStore`** — the canonical source of truth for the workflow. Every node mutation (add, remove, reorder, param change) goes through this store.
- **`configStore`** — holds the variables imported from a config file (JSON/YAML/.env). These are available globally to the `{{varName}}` interpolation system.
- **`uiStore`** — ephemeral UI state: whether the script is running, terminal visibility, and terminal output lines.

### Component Tree

```
App.tsx
├── TopBar             New / Open / Save / Export / Run buttons + workflow name
├── DndContext         @dnd-kit drag context wrapping the three panels
│   ├── ActionPalette  Left panel — grouped draggable action items
│   │   ├── PaletteGroup (Navigation / Interactions / Assertions / Utilities)
│   │   └── DraggablePaletteItem (useDraggable)
│   ├── WorkflowCanvas Center panel — sortable drop zone
│   │   ├── WorkflowCanvas (useDroppable + SortableContext)
│   │   └── ActionNode (useSortable card per step)
│   ├── ConfigPanel    Right panel — param form for selected node
│   │   ├── ParamField (input per param, with selector-picker button)
│   │   └── VarBadgeList (clickable {{varName}} chips)
│   └── CanvasDropOverlay (DragOverlay ghost while dragging)
└── Bottom pane
    ├── ScriptPreview  Monaco Editor (readOnly TypeScript)
    └── TerminalPane   Scrolling run output log
```

### Drag-and-Drop Flow

Two drag types are distinguished by `data.type` on the draggable:

1. **`palette-item`** — dragged from the palette. On drop, `workflowStore.addNode(actionId)` is called, inserting a new node at the drop position.
2. **`canvas-node`** — dragged within the canvas to reorder. On drop, `workflowStore.moveNode(from, to)` is called using the sorted indices.

### Script Generation Pipeline

The generator (`src/renderer/src/generators/playwrightGenerator.ts`) is a **pure function**:

```
generateScript(workflow: Workflow, vars: Record<string, string>) → string
```

Called live via the `useScriptGen` hook, which subscribes to both `workflowStore` and `configStore` and memoises the result. Monaco Editor always shows the latest output with no debounce.

**Two-stage pipeline:**

1. **Variable interpolation** — every param value is scanned for `{{varName}}` tokens. Each token is replaced with the matching value from `configStore.vars` (or from `workflow.baseURL` if the key is `baseURL`). Unresolved tokens are left as-is.

2. **Code emission** — a `switch` on `node.actionId` maps each action to its Playwright API call:

```
goto        → await page.goto('url');
click       → await page.click('selector');
fill        → await page.fill('selector', 'value');
select      → await page.selectOption('selector', 'value');
hover       → await page.hover('selector');
pressKey    → await page.press('selector', 'key');
              await page.keyboard.press('key');  // if no selector
expectText  → await expect(page.locator('sel')).toContainText('text');
expectVisible → await expect(page.locator('sel')).toBeVisible();
expectURL   → await expect(page).toHaveURL('url');
screenshot  → await page.screenshot({ path: 'path' });
wait        → await page.waitForTimeout(ms);
evaluateJS  → await page.evaluate(() => ...);
```

Disabled nodes become `// [disabled] Step label` comments rather than being omitted, so the diff is minimal when toggling.

### Script Execution Flow

When the user clicks **Run**:

```
Renderer                   Preload            Main Process           Child Process
   │                          │                    │                      │
   │  runScript(script, ms)   │                    │                      │
   ├─────────────────────────►│                    │                      │
   │                          │  ipcRenderer       │                      │
   │                          │  .invoke()         │                      │
   │                          ├───────────────────►│                      │
   │                          │                    │  write .spec.ts      │
   │                          │                    │  to /tmp/            │
   │                          │                    │                      │
   │                          │                    │  spawn npx           │
   │                          │                    │  playwright test     │
   │                          │                    ├─────────────────────►│
   │                          │                    │                      │
   │◄─ script:output (push) ──┤◄── send() ─────────┤◄── stdout/stderr ───┤
   │◄─ script:done   (push) ──┤◄── send() ─────────┤◄── exit code ───────┤
```

The generated script is written to a timestamped `.spec.ts` file in the OS temp directory, then `npx playwright test --headed` is spawned with `cwd` set to the app root so it finds the installed Playwright version.

---

## Config File Support

Config files are imported via the native file dialog (JSON, YAML, or `.env` format). The main process parses the file, flattens nested objects using dot notation (e.g. `api.baseURL`), and returns the flat `Record<string, string>` to the renderer.

**Example:**

```json
{ "baseURL": "https://staging.example.com", "credentials": { "user": "admin" } }
```

Becomes:
```
{ "baseURL": "https://staging.example.com", "credentials.user": "admin" }
```

In any action param, typing `{{baseURL}}` or `{{credentials.user}}` inserts the value at generation time. The canvas always stores the raw token — swapping config files updates the generated script instantly without touching nodes.

---

## Chrome Extension

The extension bridges the live browser and the desktop app, allowing users to pick element selectors and add workflow steps by clicking on real web pages instead of typing selectors manually.

### Files

| File | Role |
|---|---|
| `manifest.json` | Manifest V3 declaration — injects content scripts on all URLs |
| `background.js` | Service worker — maintains the WebSocket connection to the app |
| `content.js` | Injected into every page — handles pick mode and the action overlay |
| `content.css` | Styles for the hover highlight and the picker overlay UI |

### Communication Architecture

```
Browser Tab (content.js)
        │
        │  chrome.runtime.sendMessage()
        ▼
background.js (service worker)
        │
        │  WebSocket  ws://localhost:4000
        ▼
Electron Main Process (server.ts)
        │
        │  mainWindow.webContents.send()
        ▼
Renderer (React) via onSelectorPicked / onAddStep
```

### Extension Flow — Selector Picker

1. User clicks the extension toolbar icon in Chrome
2. `background.js` sends `{ action: 'togglePick' }` to the active tab's `content.js`
3. `content.js` enters pick mode — a blue highlight outline follows the mouse cursor via `mouseover` events
4. User clicks an element — `content.js` calls `generatePlaywrightSelector(el)` to build the best selector for that element
5. An overlay popup appears inline on the page showing the selector and an action dropdown (Click, Fill, Expect Text, Hover)
6. User confirms → `content.js` sends `{ action: 'addStep', actionId, params }` via `chrome.runtime.sendMessage`
7. `background.js` receives the message and forwards it over the WebSocket to the Electron app: `socket.send(JSON.stringify({ type: 'addStep', ... }))`
8. Electron's `server.ts` receives the WebSocket message and calls `mainWindow.webContents.send('workflow:add-step', data)`
9. The preload forwards it to React via `onAddStep`
10. `App.tsx` listens with `window.electronAPI.onAddStep(...)` and calls `workflowStore.addNode(actionId, undefined, params)` — the step appears on the canvas immediately

### Selector Generation Strategy

`generatePlaywrightSelector()` in `content.js` uses a priority cascade to build the most stable selector:

1. **Test-ID attributes** — `data-testid`, `data-test-id`, `data-qa` (most stable, checked first)
2. **Playwright role locators** — `getByRole('button', { name: 'Submit' })` for buttons/links with visible text
3. **Text content** — `text="Submit"` for other elements with short, direct text
4. **CSS path fallback** — walks up the DOM tree building a `tag#id` or `tag:nth-of-type(n)` path, stopping at the first element with an `id`

### WebSocket Reconnection

`background.js` reconnects automatically if the Electron app is restarted: the `socket.onclose` handler schedules `connectWebSocket()` with a 5-second delay, retrying indefinitely.

### Installing the Extension

The extension is unpacked — load it via **chrome://extensions → Load unpacked** pointing to the `extension/` folder. No Chrome Web Store publication is required.

---

## Workflow File Format

Workflows are saved as plain JSON (`.json`). Example:

```json
{
  "id": "abc123",
  "name": "Login Flow",
  "nodes": [
    {
      "instanceId": "n1",
      "actionId": "goto",
      "label": "Navigate To",
      "params": { "url": "{{baseURL}}/login" },
      "enabled": true
    },
    {
      "instanceId": "n2",
      "actionId": "fill",
      "label": "Fill Username",
      "params": { "selector": "#username", "value": "{{credentials.user}}" },
      "enabled": true
    }
  ],
  "browserType": "chromium",
  "headless": false,
  "timeout": 30000
}
```

Config variables (`{{...}}` tokens) are stored raw in the JSON. The actual values are resolved only at script generation time using the currently imported config file.

---

## Build & Package

```
npm run dev          Electron + Vite dev mode (hot reload)
npm run build        electron-vite production build → out/
npm run build:mac    electron-builder → .dmg + .zip
npm run build:win    electron-builder → NSIS .exe installer
npm run build:linux  electron-builder → .AppImage + .deb + .snap
```

The build tool chain is:
- **electron-vite** — bundles main, preload, and renderer separately using Vite, with the correct Node/browser targets per process
- **electron-builder** — packages the `out/` directory into platform installers, embedding the Electron binary
