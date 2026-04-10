import React, { useRef, useState, useEffect } from 'react'
import { Target, Loader2 } from 'lucide-react'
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

  const [isPicking, setIsPicking] = useState(false)

  useEffect(() => {
    if (!isPicking) return

    const unsub = window.electronAPI.onSelectorPicked((selector) => {
      onChange(selector)
      setIsPicking(false)
    })

    // Timeout picker mode after 60s
    const timeout = setTimeout(() => setIsPicking(false), 60000)

    return () => {
      unsub()
      clearTimeout(timeout)
    }
  }, [isPicking, onChange])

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
      <div className="flex gap-1.5 items-center">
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
          <button
            onClick={() => setIsPicking(!isPicking)}
            className={[
              'shrink-0 flex items-center justify-center w-8 h-8 rounded border transition-colors',
              isPicking
                ? 'bg-blue-900/50 border-blue-500 text-blue-400'
                : 'bg-zinc-800 border-zinc-600 text-zinc-400 hover:bg-zinc-700 hover:text-zinc-200'
            ].join(' ')}
            title={isPicking ? 'Waiting for browser click...' : 'Pick from browser extension'}
          >
            {isPicking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Target className="w-4 h-4" />}
          </button>
        )}
      </div>
      {param.type === 'selector' && (
        <p className="text-xs text-zinc-600 mt-1">
          {isPicking ? 'Click an element in the browser...' : 'CSS selector, XPath, or text=…'}
        </p>
      )}
    </div>
  )
}
