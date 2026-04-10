import { create } from 'zustand'

interface ConfigState {
  vars: Record<string, string>
  source: string | null
  format: 'json' | 'yaml' | 'env' | null

  setConfig: (vars: Record<string, string>, source: string, format: 'json' | 'yaml' | 'env') => void
  clearConfig: () => void
}

export const useConfigStore = create<ConfigState>((set) => ({
  vars: {},
  source: null,
  format: null,

  setConfig: (vars, source, format) => set({ vars, source, format }),
  clearConfig: () => set({ vars: {}, source: null, format: null })
}))
