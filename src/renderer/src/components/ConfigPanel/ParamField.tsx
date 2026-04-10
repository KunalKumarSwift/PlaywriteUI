import React, { useRef } from 'react'
import type { ParamDefinition } from '../../types/workflow'

interface Props {
  param: ParamDefinition
  value: string
  onChange: (value: string) => void
  onInsertVar?: (varName: string, fieldRef: React.RefObject<HTMLInputElement | HTMLTextAreaElement>) => void
}

export function ParamField({ param, value, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const baseClass =
    'w-full bg-zinc-800 border border-zinc-600 rounded px-2 py-1.5 text-sm text-zinc-100 ' +
    'placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500'

  if (param.type === 'code') {
    return (
      <div>
        <label className="block text-xs text-zinc-400 mb-1">
          {param.label}
          {param.required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={param.placeholder}
          rows={4}
          className={`${baseClass} font-mono text-xs resize-none`}
          spellCheck={false}
        />
      </div>
    )
  }

  if (param.type === 'number') {
    return (
      <div>
        <label className="block text-xs text-zinc-400 mb-1">
          {param.label}
          {param.required && <span className="text-red-500 ml-0.5">*</span>}
        </label>
        <input
          ref={inputRef}
          type="number"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={param.placeholder ?? param.defaultValue}
          className={baseClass}
        />
      </div>
    )
  }

  return (
    <div>
      <label className="block text-xs text-zinc-400 mb-1">
        {param.label}
        {param.required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={param.placeholder}
        className={[baseClass, param.type === 'selector' ? 'font-mono text-xs' : ''].join(' ')}
        spellCheck={false}
      />
      {param.type === 'selector' && (
        <p className="text-xs text-zinc-600 mt-1">CSS selector, XPath, or text=…</p>
      )}
    </div>
  )
}
