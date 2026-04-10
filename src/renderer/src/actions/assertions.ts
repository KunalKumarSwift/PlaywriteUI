import type { ActionDefinition } from '../types/workflow'

export const assertionActions: ActionDefinition[] = [
  {
    id: 'expectText',
    label: 'Expect Text',
    category: 'assertions',
    description: 'Assert that an element contains the expected text',
    icon: 'FileText',
    color: 'assertions',
    params: [
      {
        name: 'selector',
        label: 'Selector',
        type: 'selector',
        required: true,
        placeholder: 'h1, .title'
      },
      {
        name: 'text',
        label: 'Expected Text',
        type: 'string',
        required: true,
        placeholder: 'Welcome or {{expectedText}}'
      }
    ]
  },
  {
    id: 'expectVisible',
    label: 'Expect Visible',
    category: 'assertions',
    description: 'Assert that an element is visible on the page',
    icon: 'Eye',
    color: 'assertions',
    params: [
      {
        name: 'selector',
        label: 'Selector',
        type: 'selector',
        required: true,
        placeholder: '.success-banner'
      }
    ]
  },
  {
    id: 'expectURL',
    label: 'Expect URL',
    category: 'assertions',
    description: 'Assert that the current URL matches',
    icon: 'Link',
    color: 'assertions',
    params: [
      {
        name: 'url',
        label: 'Expected URL / Pattern',
        type: 'url',
        required: true,
        placeholder: 'https://example.com/dashboard or {{baseURL}}/dashboard'
      }
    ]
  }
]
