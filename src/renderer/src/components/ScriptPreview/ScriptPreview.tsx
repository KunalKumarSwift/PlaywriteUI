import React, { Suspense } from 'react'
import { useScriptGen } from '../../hooks/useScriptGen'

// Lazy load Monaco to avoid blocking initial render
const Editor = React.lazy(() =>
  import('@monaco-editor/react').then((m) => ({ default: m.default }))
)

export function ScriptPreview() {
  const script = useScriptGen()

  return (
    <div className="flex flex-col h-full">
      <div className="px-3 py-1.5 bg-zinc-900 border-b border-zinc-700 shrink-0 flex items-center justify-between">
        <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
          Generated Script
        </span>
        <span className="text-xs text-zinc-700">TypeScript · Playwright</span>
      </div>
      <div className="flex-1 overflow-hidden">
        <Suspense
          fallback={
            <div className="flex items-center justify-center h-full text-xs text-zinc-600">
              Loading editor…
            </div>
          }
        >
          <Editor
            height="100%"
            defaultLanguage="typescript"
            value={script}
            theme="vs-dark"
            options={{
              readOnly: true,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              fontSize: 12,
              lineNumbers: 'on',
              renderLineHighlight: 'none',
              wordWrap: 'on',
              folding: false,
              lineDecorationsWidth: 0,
              lineNumbersMinChars: 3,
              padding: { top: 8, bottom: 8 }
            }}
          />
        </Suspense>
      </div>
    </div>
  )
}
