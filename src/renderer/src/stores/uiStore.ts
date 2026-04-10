import { create } from 'zustand'

export interface TerminalLine {
  text: string
  stream: 'stdout' | 'stderr' | 'system'
  timestamp: number
}

interface UIState {
  isRunning: boolean
  terminalOpen: boolean
  terminalLines: TerminalLine[]
  lastExitCode: number | null

  setRunning: (running: boolean) => void
  toggleTerminal: () => void
  openTerminal: () => void
  appendTerminalLine: (text: string, stream: 'stdout' | 'stderr' | 'system') => void
  clearTerminal: () => void
  setExitCode: (code: number) => void
}

export const useUIStore = create<UIState>((set) => ({
  isRunning: false,
  terminalOpen: false,
  terminalLines: [],
  lastExitCode: null,

  setRunning: (isRunning) => set({ isRunning }),

  toggleTerminal: () => set((s) => ({ terminalOpen: !s.terminalOpen })),

  openTerminal: () => set({ terminalOpen: true }),

  appendTerminalLine: (text, stream) =>
    set((s) => ({
      terminalLines: [
        ...s.terminalLines,
        { text, stream, timestamp: Date.now() }
      ]
    })),

  clearTerminal: () => set({ terminalLines: [], lastExitCode: null }),

  setExitCode: (code) => set({ lastExitCode: code })
}))
