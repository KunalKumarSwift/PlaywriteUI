import type { ActionDefinition } from '../types/workflow'

export const utilityActions: ActionDefinition[] = [
  {
    id: 'screenshot',
    label: 'Take Screenshot',
    category: 'utilities',
    description: 'Capture a screenshot of the page',
    icon: 'Camera',
    color: 'utilities',
    params: [
      {
        name: 'path',
        label: 'File Path (optional)',
        type: 'string',
        required: false,
        placeholder: 'screenshots/step.png'
      }
    ]
  },
  {
    id: 'wait',
    label: 'Wait',
    category: 'utilities',
    description: 'Wait for a number of milliseconds',
    icon: 'Clock',
    color: 'utilities',
    params: [
      {
        name: 'ms',
        label: 'Milliseconds',
        type: 'number',
        required: true,
        defaultValue: '1000',
        placeholder: '1000'
      }
    ]
  },
  {
    id: 'evaluateJS',
    label: 'Evaluate JS',
    category: 'utilities',
    description: 'Execute JavaScript in the browser context',
    icon: 'Code2',
    color: 'utilities',
    params: [
      {
        name: 'expression',
        label: 'JS Expression',
        type: 'code',
        required: true,
        placeholder: '() => document.title'
      }
    ]
  }
]
