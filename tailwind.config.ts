import type { Config } from 'tailwindcss'

export default {
  content: ['./src/renderer/src/**/*.{js,ts,jsx,tsx}', './src/renderer/index.html'],
  theme: {
    extend: {
      colors: {
        navigation: {
          DEFAULT: '#3b82f6',
          light: '#dbeafe',
          dark: '#1d4ed8'
        },
        interactions: {
          DEFAULT: '#10b981',
          light: '#d1fae5',
          dark: '#059669'
        },
        assertions: {
          DEFAULT: '#f59e0b',
          light: '#fef3c7',
          dark: '#d97706'
        },
        utilities: {
          DEFAULT: '#8b5cf6',
          light: '#ede9fe',
          dark: '#7c3aed'
        }
      },
      fontFamily: {
        mono: ['JetBrains Mono', 'Menlo', 'Monaco', 'Courier New', 'monospace']
      }
    }
  },
  plugins: []
} satisfies Config
