import type { ActionDefinition } from '../types/workflow'

export const interactionActions: ActionDefinition[] = [
  {
    id: 'click',
    label: 'Click Element',
    category: 'interactions',
    description: 'Click on an element',
    icon: 'MousePointer',
    color: 'interactions',
    params: [
      {
        name: 'selector',
        label: 'Selector',
        type: 'selector',
        required: true,
        placeholder: '#button, .class, text=Submit'
      }
    ]
  },
  {
    id: 'fill',
    label: 'Fill Input',
    category: 'interactions',
    description: 'Fill an input field with text',
    icon: 'PenLine',
    color: 'interactions',
    params: [
      {
        name: 'selector',
        label: 'Selector',
        type: 'selector',
        required: true,
        placeholder: '#username, input[name="email"]'
      },
      {
        name: 'value',
        label: 'Value',
        type: 'string',
        required: true,
        placeholder: 'Text or {{varName}}'
      }
    ]
  },
  {
    id: 'select',
    label: 'Select Option',
    category: 'interactions',
    description: 'Select an option in a <select> element',
    icon: 'ListChecks',
    color: 'interactions',
    params: [
      {
        name: 'selector',
        label: 'Selector',
        type: 'selector',
        required: true,
        placeholder: 'select#country'
      },
      {
        name: 'value',
        label: 'Option Value',
        type: 'string',
        required: true,
        placeholder: 'option value or {{var}}'
      }
    ]
  },
  {
    id: 'hover',
    label: 'Hover Element',
    category: 'interactions',
    description: 'Hover over an element',
    icon: 'Hand',
    color: 'interactions',
    params: [
      {
        name: 'selector',
        label: 'Selector',
        type: 'selector',
        required: true,
        placeholder: '.menu-item'
      }
    ]
  },
  {
    id: 'pressKey',
    label: 'Press Key',
    category: 'interactions',
    description: 'Press a keyboard key',
    icon: 'Keyboard',
    color: 'interactions',
    params: [
      {
        name: 'selector',
        label: 'Selector (optional)',
        type: 'selector',
        required: false,
        placeholder: 'Focus element first, or leave empty'
      },
      {
        name: 'key',
        label: 'Key',
        type: 'key',
        required: true,
        placeholder: 'Enter, Tab, Escape, ArrowDown…'
      }
    ]
  }
]
