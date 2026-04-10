import { readFileSync, writeFileSync, mkdirSync } from 'fs'
import { dirname } from 'path'
import yaml from 'js-yaml'
import type { Workflow } from '../shared/workflow'

export function readWorkflow(filePath: string): Workflow {
  const content = readFileSync(filePath, 'utf-8')
  return JSON.parse(content) as Workflow
}

export function writeWorkflow(filePath: string, workflow: Workflow): void {
  ensureDir(filePath)
  writeFileSync(filePath, JSON.stringify(workflow, null, 2), 'utf-8')
}

export function writeScript(filePath: string, script: string): void {
  ensureDir(filePath)
  writeFileSync(filePath, script, 'utf-8')
}

export interface ConfigParseResult {
  vars: Record<string, string>
  format: 'json' | 'yaml' | 'env'
  source: string
}

export function parseConfigFile(filePath: string): ConfigParseResult {
  const content = readFileSync(filePath, 'utf-8')
  const ext = filePath.split('.').pop()?.toLowerCase()

  if (ext === 'json') {
    const parsed = JSON.parse(content) as Record<string, unknown>
    return {
      vars: flattenObject(parsed),
      format: 'json',
      source: filePath
    }
  }

  if (ext === 'yaml' || ext === 'yml') {
    const parsed = yaml.load(content) as Record<string, unknown>
    return {
      vars: flattenObject(parsed),
      format: 'yaml',
      source: filePath
    }
  }

  // .env format
  const vars: Record<string, string> = {}
  content.split('\n').forEach((line) => {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) return
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx < 0) return
    const key = trimmed.slice(0, eqIdx).trim()
    let value = trimmed.slice(eqIdx + 1).trim()
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1)
    }
    if (key) vars[key] = value
  })
  return { vars, format: 'env', source: filePath }
}

function flattenObject(obj: Record<string, unknown>, prefix = ''): Record<string, string> {
  const result: Record<string, string> = {}
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(result, flattenObject(value as Record<string, unknown>, fullKey))
    } else {
      result[fullKey] = String(value)
    }
  }
  return result
}

function ensureDir(filePath: string): void {
  try {
    mkdirSync(dirname(filePath), { recursive: true })
  } catch {
    // already exists
  }
}
