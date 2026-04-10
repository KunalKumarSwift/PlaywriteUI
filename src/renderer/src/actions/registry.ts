import type { ActionDefinition, ActionId, ActionCategory } from '../types/workflow'
import { navigationActions } from './navigation'
import { interactionActions } from './interactions'
import { assertionActions } from './assertions'
import { utilityActions } from './utilities'

export const ALL_ACTIONS: ActionDefinition[] = [
  ...navigationActions,
  ...interactionActions,
  ...assertionActions,
  ...utilityActions
]

export const ACTION_REGISTRY = new Map<ActionId, ActionDefinition>(
  ALL_ACTIONS.map((a) => [a.id, a])
)

export const CATEGORY_ORDER: ActionCategory[] = ['navigation', 'interactions', 'assertions', 'utilities']

export const CATEGORY_LABELS: Record<ActionCategory, string> = {
  navigation: 'Navigation',
  interactions: 'Interactions',
  assertions: 'Assertions',
  utilities: 'Utilities'
}

export function getActionsByCategory(category: ActionCategory): ActionDefinition[] {
  return ALL_ACTIONS.filter((a) => a.category === category)
}

export function getAction(id: ActionId): ActionDefinition {
  const def = ACTION_REGISTRY.get(id)
  if (!def) throw new Error(`Unknown action: ${id}`)
  return def
}
