import type { ActionDefinition } from '../types/workflow'

export const navigationActions: ActionDefinition[] = [
  {
    id: 'goto',
    label: 'Navigate To',
    category: 'navigation',
    description: 'Navigate to a URL',
    icon: 'Navigation',
    color: 'navigation',
    params: [
      {
        name: 'url',
        label: 'URL',
        type: 'url',
        required: true,
        placeholder: 'https://example.com or {{baseURL}}'
      }
    ]
  },
  {
    id: 'reload',
    label: 'Reload Page',
    category: 'navigation',
    description: 'Reload the current page',
    icon: 'RefreshCw',
    color: 'navigation',
    params: []
  },
  {
    id: 'goBack',
    label: 'Go Back',
    category: 'navigation',
    description: 'Navigate back in browser history',
    icon: 'ArrowLeft',
    color: 'navigation',
    params: []
  },
  {
    id: 'goForward',
    label: 'Go Forward',
    category: 'navigation',
    description: 'Navigate forward in browser history',
    icon: 'ArrowRight',
    color: 'navigation',
    params: []
  }
]
